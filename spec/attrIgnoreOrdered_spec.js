"use strict";

import XMLBuilder from "../src/fxb.js";

describe("XMLBuilder: ignoreAttributes filters with preserveOrder", function () {
    const data = [{
        tag: [{ tag2: [{ "#text": "v" }], ":@": { "@_ns:a": 1, "@_b": 2 } }],
        ":@": { "@_ns:a": 1, "@_b": 2 }
    }];

    it("should filter by array of strings", function () {
        const builder = new XMLBuilder({ preserveOrder: true, ignoreAttributes: ["ns:a"] });
        expect(builder.build(data)).toBe('<tag b="2"><tag2 b="2">v</tag2></tag>');
    });

    it("should filter by array of RegExp", function () {
        const builder = new XMLBuilder({ preserveOrder: true, ignoreAttributes: [/^b$/] });
        expect(builder.build(data)).toBe('<tag ns:a="1"><tag2 ns:a="1">v</tag2></tag>');
    });

    it("should call the callback with the same arguments as without preserveOrder", function () {
        const calls = { true: [], false: [] };
        const build = (preserveOrder, obj) => new XMLBuilder({
            preserveOrder,
            ignoreAttributes: (name, jPath) => { calls[preserveOrder].push([name, jPath]); return jPath === "tag.tag2"; }
        }).build(obj);
        const expected = '<tag ns:a="1" b="2"><tag2>v</tag2></tag>';
        expect(build(true, data)).toBe(expected);
        expect(build(false, { tag: { "@_ns:a": 1, "@_b": 2, tag2: { "@_ns:a": 1, "@_b": 2, "#text": "v" } } })).toBe(expected);
        expect(calls.true).toEqual(calls.false);
    });

    it("should filter attributes of stop nodes", function () {
        const builder = new XMLBuilder({ preserveOrder: true, ignoreAttributes: ["b"], stopNodes: ["tag"] });
        expect(builder.build(data)).toBe('<tag ns:a="1"><tag2 ns:a="1">v</tag2></tag>');
    });

    it("should keep ignoring or building all attributes for true and false", function () {
        expect(new XMLBuilder({ preserveOrder: true }).build(data)).toBe("<tag><tag2>v</tag2></tag>");
        expect(new XMLBuilder({ preserveOrder: true, ignoreAttributes: false }).build(data))
            .toBe('<tag ns:a="1" b="2"><tag2 ns:a="1" b="2">v</tag2></tag>');
    });
});
