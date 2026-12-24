"use strict";

import XMLBuilder from "../src/fxb.js";

describe("XMLBuilder: empty input", function () {
    it("should build an empty string for null and undefined", function () {
        for (const preserveOrder of [false, true]) {
            const builder = new XMLBuilder({ preserveOrder });
            expect(builder.build(undefined)).toBe("");
            expect(builder.build(null)).toBe("");
        }
    });
});
