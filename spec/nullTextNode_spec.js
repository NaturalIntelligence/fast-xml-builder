"use strict";

import XMLBuilder from "../src/fxb.js";

describe("XMLBuilder: null text, CDATA and comment nodes", function () {
    const options = { ignoreAttributes: false, cdataPropName: "#cdata", commentPropName: "#comment" };

    it("should treat a null text node as empty", function () {
        const builder = new XMLBuilder(options);
        expect(builder.build({ a: { "#text": null } })).toBe("<a></a>");
        expect(builder.build({ a: { "@_x": 1, "#text": null } })).toBe('<a x="1"></a>');
        expect(builder.build({ a: { "#text": null, b: 1 } })).toBe("<a><b>1</b></a>");
        expect(builder.build({ a: [{ "#text": null }, { "@_x": 1, "#text": null }] })).toBe('<a></a><a x="1"></a>');
    });

    it("should honor suppressEmptyNode for a null text node", function () {
        const builder = new XMLBuilder({ ...options, suppressEmptyNode: true });
        expect(builder.build({ a: { "#text": null }, b: { "@_x": 1, "#text": null } })).toBe('<a/><b x="1"/>');
    });

    it("should skip null entries in CDATA and comment lists", function () {
        const builder = new XMLBuilder(options);
        expect(builder.build({ a: { "#cdata": ["x", null], "#comment": [null, "y"] } }))
            .toBe("<a><![CDATA[x]]><!--y--></a>");
    });

    it("should skip null text nodes when order is preserved", function () {
        const builder = new XMLBuilder({ ...options, preserveOrder: true });
        expect(builder.build([{ a: [{ "#text": null }, { b: [{ "#text": undefined }] }, { "#text": "x" }] }]))
            .toBe("<a><b></b>x</a>");
    });

    it("should skip null CDATA and comment nodes when order is preserved", function () {
        const data = [{ a: [
            { "#cdata": [{ "#text": null }] }, { "#comment": [{ "#text": undefined }] },
            { "#cdata": [{ "#text": "x" }] }, { "#comment": [{ "#text": "y" }] }
        ] }];
        expect(new XMLBuilder({ ...options, preserveOrder: true }).build(data)).toBe("<a><![CDATA[x]]><!--y--></a>");
    });

    it("should skip null nodes in stop nodes when order is preserved", function () {
        const builder = new XMLBuilder({ ...options, preserveOrder: true, stopNodes: ["a"] });
        expect(builder.build([{ a: [
            { "#text": null }, { "#cdata": [{ "#text": null }] }, { "#comment": [{ "#text": null }] }, { "#text": "x" }
        ] }])).toBe("<a>x</a>");
    });

    it("should still build null tags and falsy text", function () {
        const builder = new XMLBuilder(options);
        expect(builder.build({ a: null, b: [null, 1], c: { "@_x": 1, "#text": 0 }, d: { "#text": false } }))
            .toBe('<a/><b/><b>1</b><c x="1">0</c><d>false</d>');
    });
});
