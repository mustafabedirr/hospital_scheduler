import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "@/middleware";

describe("public landing routes", () => {
  it.each(["/", "/landing"])("keeps %s accessible without a session", (pathname) => {
    const response = middleware(new NextRequest(`http://localhost${pathname}`));

    expect(response.headers.get("location")).toBeNull();
  });
});
