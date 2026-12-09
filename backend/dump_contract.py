"""Write request body fields for every endpoint to docs/API_CONTRACT.txt."""
from pathlib import Path

from app.main import app

OUTPUT = Path(__file__).resolve().parents[1] / "docs" / "API_CONTRACT.txt"


def main():
    spec = app.openapi()
    schemas = spec.get("components", {}).get("schemas", {})
    lines = []
    for path, methods in spec["paths"].items():
        for method, operation in methods.items():
            lines.append(f"{method.upper()} {path}")
            content = operation.get("requestBody", {}).get("content", {})
            for body in content.values():
                name = body.get("schema", {}).get("$ref", "").split("/")[-1]
                schema = schemas.get(name, body.get("schema", {}))
                required = set(schema.get("required", []))
                for field in schema.get("properties", {}):
                    lines.append(f"    {field}{' (required)' if field in required else ''}")
    OUTPUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("docs/API_CONTRACT.txt written")


if __name__ == "__main__":
    main()
