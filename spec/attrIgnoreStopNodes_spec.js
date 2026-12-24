"use strict";

import XMLBuilder from "../src/fxb.js";

describe("XMLBuilder: ignoreAttributes filters on stop nodes", function () {
    const data = { root: { a: { "@_x": 1, "@_y": 2, "#text": "<b>" }, c: { "@_x": 1, "@_y": 2 } } };

    it("should filter by list", function () {
        const builder = new XMLBuilder({ ignoreAttributes: ["x"], stopNodes: ["root.a"] });
        expect(builder.build(data)).toBe('<root><a y="2"><b></a><c y="2"></c></root>');
    });

    it("should filter by callback with the path of the stop node", function () {
        const builder = new XMLBuilder({
            ignoreAttributes: (name, jPath) => name === "x" && jPath === "root.a",
            stopNodes: ["root.a"]
        });
        expect(builder.build(data)).toBe('<root><a y="2"><b></a><c x="1" y="2"></c></root>');
    });

    it("should filter nested and repeated nodes", function () {
        const builder = new XMLBuilder({ ignoreAttributes: ["x"], stopNodes: ["root"] });
        expect(builder.build({ root: { a: [{ "@_x": 1, "@_y": 2 }], b: { "@_x": 1, "@_y": 2 } } }))
            .toBe('<root><a y="2"/><b y="2"/></root>');
    });
});
