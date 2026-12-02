from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/api/auth", tags=["auth"])


def pending() -> None:
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Endpoint pendiente",
    )


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register():
    pending()


@router.post("/login")
def login():
    pending()


@router.get("/me")
def me():
    pending()
