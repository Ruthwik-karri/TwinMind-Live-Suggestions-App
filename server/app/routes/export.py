from datetime import datetime
from fastapi import APIRouter
from ..models import SessionExport

router = APIRouter(prefix="/export", tags=["export"])


@router.post("")
def export_session(payload: SessionExport):
    return {
        "exported_at": datetime.utcnow().isoformat() + "Z",
        "data": payload.model_dump(),
    }