from collections.abc import Generator

from sqlmodel import Session, create_engine

from .config import DATABASE_URL, DB_MAX_OVERFLOW, DB_POOL_SIZE

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,
    pool_size=DB_POOL_SIZE,
    max_overflow=DB_MAX_OVERFLOW,
    pool_timeout=30,
)


def get_session() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
