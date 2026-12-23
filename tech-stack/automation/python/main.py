"""Small, dependency-free SpaceOva automation starter."""

from datetime import datetime, timezone


def health_summary() -> dict[str, str]:
    """Return a simple status object for local scripts."""
    return {
        "project": "SpaceOva",
        "status": "ready",
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


if __name__ == "__main__":
    for key, value in health_summary().items():
        print(f"{key}: {value}")
