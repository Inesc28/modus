from datetime import time

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from database import get_session
from models import BlockType, ScheduleBlock, User
from schemas import ScheduleBlockCreate, ScheduleBlockOut, ScheduleBlockUpdate, ScheduleSummary
from security import get_current_user

router = APIRouter(prefix="/api/schedule", tags=["schedule"])

WINDOW_START = time(7, 0)
WINDOW_END = time(22, 0)
WINDOW_MINUTES_PER_DAY = 15 * 60
WEEK_DAYS = 7
WEEK_MINUTES = WINDOW_MINUTES_PER_DAY * WEEK_DAYS

DUPLICATE_RANGE = "Ese bloque se solapa con otro de tu horario."
BLOCK_NOT_FOUND = "El bloque no existe."


def _to_out(block: ScheduleBlock) -> ScheduleBlockOut:
    return ScheduleBlockOut.model_validate(block, from_attributes=True)


def _minutes(value: time) -> int:
    return value.hour * 60 + value.minute


def _minutes_in_window(block: ScheduleBlock) -> int:
    start = max(block.start_time, WINDOW_START)
    end = min(block.end_time, WINDOW_END)
    if end <= start:
        return 0
    return _minutes(end) - _minutes(start)


def _has_overlap(
    session: Session,
    user_id: int,
    day: int,
    start: time,
    end: time,
    exclude_id: int | None = None,
) -> bool:
    statement = select(ScheduleBlock).where(
        ScheduleBlock.user_id == user_id,
        ScheduleBlock.day == day,
    )
    for block in session.exec(statement).all():
        if exclude_id is not None and block.id == exclude_id:
            continue
        if start < block.end_time and end > block.start_time:
            return True
    return False


def _get_owned_block(session: Session, block_id: int, user_id: int) -> ScheduleBlock:
    block = session.get(ScheduleBlock, block_id)
    if block is None or block.user_id != user_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, BLOCK_NOT_FOUND)
    return block


@router.get("", response_model=list[ScheduleBlockOut])
def list_blocks(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[ScheduleBlockOut]:
    statement = (
        select(ScheduleBlock)
        .where(ScheduleBlock.user_id == current_user.id)
        .order_by(ScheduleBlock.day.asc(), ScheduleBlock.start_time.asc())
    )
    return [_to_out(block) for block in session.exec(statement).all()]


@router.get("/summary", response_model=ScheduleSummary)
def schedule_summary(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> ScheduleSummary:
    statement = select(ScheduleBlock).where(ScheduleBlock.user_id == current_user.id)
    blocks = session.exec(statement).all()

    totals = {BlockType.lesson: 0, BlockType.work: 0, BlockType.other: 0}
    for block in blocks:
        totals[BlockType(block.type)] += _minutes_in_window(block)

    busy = sum(totals.values())
    free_minutes = max(0, WEEK_MINUTES - busy)

    return ScheduleSummary(
        free_hours=round(free_minutes / 60, 1),
        busy_hours=round(busy / 60, 1),
        class_hours=round(totals[BlockType.lesson] / 60, 1),
        work_hours=round(totals[BlockType.work] / 60, 1),
        other_hours=round(totals[BlockType.other] / 60, 1),
        window_start=WINDOW_START.strftime("%H:%M"),
        window_end=WINDOW_END.strftime("%H:%M"),
    )


@router.post("", response_model=ScheduleBlockOut, status_code=status.HTTP_201_CREATED)
def create_block(
    payload: ScheduleBlockCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> ScheduleBlockOut:
    if _has_overlap(
        session, current_user.id, payload.day, payload.start_time, payload.end_time
    ):
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICATE_RANGE)

    block = ScheduleBlock(
        day=payload.day,
        start_time=payload.start_time,
        end_time=payload.end_time,
        type=payload.type,
        title=payload.title,
        location=payload.location,
        user_id=current_user.id,
    )
    session.add(block)
    session.commit()
    session.refresh(block)
    return _to_out(block)


@router.put("/{block_id}", response_model=ScheduleBlockOut)
def update_block(
    block_id: int,
    payload: ScheduleBlockUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> ScheduleBlockOut:
    block = _get_owned_block(session, block_id, current_user.id)

    if _has_overlap(
        session,
        current_user.id,
        payload.day,
        payload.start_time,
        payload.end_time,
        exclude_id=block.id,
    ):
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICATE_RANGE)

    block.day = payload.day
    block.start_time = payload.start_time
    block.end_time = payload.end_time
    block.type = payload.type
    block.title = payload.title
    block.location = payload.location
    session.add(block)
    session.commit()
    session.refresh(block)
    return _to_out(block)


@router.delete("/{block_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_block(
    block_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    block = _get_owned_block(session, block_id, current_user.id)
    session.delete(block)
    session.commit()
