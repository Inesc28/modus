from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


def pending() -> None:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Endpoint pendiente",
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def create_task():
    pending()


@router.get("/prioritized")
def list_prioritized_tasks():
    pending()
