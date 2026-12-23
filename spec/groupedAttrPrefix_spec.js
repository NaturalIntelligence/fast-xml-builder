"use strict";

import XMLBuilder from "../src/fxb.js";

import { XMLParser } from "fast-xml-parser";

describe("XMLBuilder: attributeNamePrefix with attributesGroupName", function () {
    const options = { ignoreAttributes: false, attributesGroupName: "$" };

    it("should restore XML parsed with the same options", function () {
        const xml = '<?xml version="1.0"?><root><a x="1" ns:y="2">text</a></root>';
        const obj = new XMLParser(options).parse(xml);
        expect(obj.root.a.$["@_x"]).toBe("1");
        expect(new XMLBuilder(options).build(obj)).toBe(xml);
    });

    it("should strip a custom prefix and keep names without prefix", function () {
        const builder = new XMLBuilder({ ...options, attributeNamePrefix: "attr-" });
        expect(builder.build({ a: { $: { "attr-x": 1, y: 2 } } })).toBe('<a x="1" y="2"></a>');
    });

    it("should pass the name without prefix to callbacks", function () {
        const names = [];
        const builder = new XMLBuilder({
            ...options,
            attributeValueProcessor: (name, val) => { names.push(name); return val; },
            sanitizeName: (name) => { names.push("sanitize " + name); return "safe"; }
        });
        expect(builder.build({ a: { $: { "@_x": 1, "@_b c": 2 } } })).toBe('<a x="1" safe="2"></a>');
        expect(names).toEqual(["x", "sanitize b c", "safe"]);
    });
});
