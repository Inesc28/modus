from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/api/subjects", tags=["subjects"])


def pending() -> None:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Endpoint pendiente",
    )


@router.get("")
def list_subjects():
    pending()


@router.post("", status_code=status.HTTP_201_CREATED)
def create_subject():
    pending()
