# stopNodes

## Purpose

A stop node marks a branch that the builder should not process. This:

- saves processing cost, and
- keeps the data raw.

So inside a stop node, text is not entity-encoded, and `tagValueProcessor` and `attributeValueProcessor` are not applied. This applies to the whole subtree, including nested nodes.

## No sanitization

`sanitizeName` and the value processors do not apply inside a stop node. Names, values and nested keys are written as given. Do not put untrusted data in a stop node, whether as a value or as a key.

Sanitizing would contradict the purpose: it adds processing cost and can change data that should stay raw. Clean the data before building, or do not mark that branch as a stop node.

The stop node's own tag name is still checked by `sanitizeName`. Its attribute names are not.

Because nothing is encoded, the output is only well-formed XML if your raw content is.

A string is the cheapest input. A nested object is still walked to turn it into XML, so it skips encoding and processing but not traversal.

## Selecting stop nodes

`stopNodes` takes path strings or `Expression` instances from `path-expression-matcher`.

| Pattern | Matches |
|---|---|
| `root.stop` | `stop` directly under `root` |
| `..stop` | `stop` at any depth |
| `*.stop` | old syntax, converted to `..stop` |
| `root.stop[lang=hi]` | `stop` with attribute `lang="hi"` (needs `ignoreAttributes: false`) |

Once a node matches, all its descendants are raw. They do not need to be listed.

The examples below use:

```js
const options = { ignoreAttributes: false, stopNodes: ["root.stop"] };
```

## Nested nodes with a text property

`preserveOrder: false`

```js
{ root: { stop: { b: { "#text": "a < b & c", "@_id": "1" } } } }
```

`preserveOrder: true`

```js
[{ root: [{ stop: [{ b: [{ "#text": "a < b & c" }], ":@": { "@_id": "1" } }] }] }]
```

Both produce:

```xml
<root><stop><b id="1">a < b & c</b></stop></root>
```

The property name follows the `textNodeName` option.

## Nested nodes without a text property

`preserveOrder: false`

```js
{ root: { stop: { b: { c: "a < b & c" } } } }
```

`preserveOrder: true` (the leaf is a plain string instead of a `[{ "#text": ... }]` array)

```js
[{ root: [{ stop: [{ b: [{ c: "a < b & c" }] }] }] }]
```

Both produce:

```xml
<root><stop><b><c>a < b & c</c></b></stop></root>
```

## Text mixed with child nodes

Only `preserveOrder: true` supports this.

```js
[{ root: [{ stop: [{ "#text": "<head>" }, { b: [{ "#text": "kid" }] }, { "#text": "<tail>" }] }] }]
// <root><stop><head><b>kid</b><tail></stop></root>
```

With `preserveOrder: false`, an object that has `#text` is written as that text only. Its sibling child nodes are **dropped**.

```js
{ root: { stop: { "#text": "raw", b: "kid" } } }
// <root><stop>raw</stop></root>
```

## Repeated and empty nodes

| Input for `b` | `preserveOrder: false` | `preserveOrder: true` |
|---|---|---|
| repeated | `b: ["1", "2"]` or `b: [{...}, {...}]` | one `{ b: [...] }` entry per node |
| `{}` or `[]` | `<b/>` | `<b/>` |
| empty string as `b` | `<b></b>` | `<b/>` |
| empty `#text` | `<b/>` | `<b/>` |

## Special input

This is expected behaviour.

- **`undefined`:** keys and text set to `undefined` are dropped.
- **`null`:** a child set to `null` is written as `<b/>`, and `null` text is written as empty. Items inside an array are different, see the limitations below.
- **CDATA and comments:** they get no special treatment inside a stop node. With `preserveOrder: false`, a `cdataPropName` or `commentPropName` key is written as a tag with that name. With `preserveOrder: true`, only the text is written, without `<![CDATA[ ]]>` or `<!-- -->`. To keep the markers, put them in the raw text yourself.
- **`ignoreAttributes: true`:** with `preserveOrder: false`, the builder does not recognise attribute keys, so a nested `"@_id": 1` can be written as `<@_id>1</@_id>`, which is invalid XML. Remove such keys or set `ignoreAttributes: false`.

## Options inside a stop node

| Option | Effect on nested nodes |
|---|---|
| `format` | Raw content is not indented. |
| `suppressEmptyNode` | No effect. It still applies to the stop node itself. |
| `suppressBooleanAttributes` | Applies: `"@_x": true` is written as `x`. |
| `maxNestedTags` | Applies. |
| `processEntities` | No effect. Nothing is encoded. |

Quotes in attribute values are always escaped (`&quot;`, `&apos;`). Other characters are left as they are.

## Current limitations

These describe today's behaviour and are covered by tests. Some are likely bugs.

| Mode | Input inside a stop node | Result |
|---|---|---|
| `preserveOrder: false` | `#text` next to child nodes | child nodes are dropped |
| `preserveOrder: false` | `true`, `false` or `null` inside an array | item is dropped |
| `preserveOrder: true` | processing instruction | skipped |
