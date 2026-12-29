import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",

        include: [
            "tests/unit/**/*.test.{js,ts}"
        ],

        coverage: {
            provider: "v8",

            include: [
                "src/core/**/*.{js,ts}"
            ],

            reporter: [
                "text",
                "html"
            ]
        }
    }
});