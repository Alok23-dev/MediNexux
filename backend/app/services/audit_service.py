"""Security & compliance audit logging service."""

from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from backend.app.models.entities import AuditLog


def record_audit_event(
    db: Session,
    *,
    user_id: str | None,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
    ip_address: str | None = None,
    details: dict[str, Any] | None = None,
) -> None:
    """Persist an audit trail entry for sensitive healthcare operations."""
    entry = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        ip_address=ip_address,
        details=details or {},
    )
    db.add(entry)
    db.commit()
