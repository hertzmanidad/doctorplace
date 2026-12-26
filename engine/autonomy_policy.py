#!/usr/bin/env python3
"""Política local acotada para autonomía y aprendizaje local.

Permite generar/priorizar propuestas y, con `learn_local`, aplicar Q&A
verificadas al brain local con gate, auditoría y rollback. No autoriza
modificación del runtime, publicación externa ni aprendizaje programado.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
import time

ALLOWED_AUTONOMOUS_ACTIONS = frozenset({
    "generate_proposal",
    "prioritize_proposals",
    "learn_local",
})


def require_allowed(action: str) -> None:
    if action not in ALLOWED_AUTONOMOUS_ACTIONS:
        raise PermissionError(f"acción autónoma no permitida: {action}")


def audit(proposals_dir: Path, action: str, proposal_id: str | None = None, **details: object) -> None:
    """Añade un registro local de auditoría, sin guardar texto del chat."""
    proposals_dir.mkdir(parents=True, exist_ok=True)
    record = {
        "ts": int(time.time()),
        "action": action,
        "proposal_id": proposal_id,
        **details,
    }
    path = proposals_dir / "autonomy_audit.jsonl"
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(record, ensure_ascii=False, sort_keys=True) + "\n")
        handle.flush()
        os.fsync(handle.fileno())
