"""
Seed script to create demo user with sample data for testing.

Demo Credentials:
    Email: demo@zephyr.app
    Password: DemoPass123

Run from backend directory:
    python -m scripts.seed_demo_data

Or via docker:
    docker exec -it taskmanager-backend python -m scripts.seed_demo_data
"""

import sys
from pathlib import Path
from datetime import datetime, timedelta
import uuid

# Add the backend app to the path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.user import User
from app.models.task import Task, TaskStatus, TaskPriority
from app.models.meeting import Meeting
from app.models.journal import Journal, Sentiment
from app.auth.password import hash_password


# Demo user credentials
DEMO_EMAIL = "demo@zephyr.app"
DEMO_PASSWORD = "DemoPass123"
DEMO_FULL_NAME = "Demo User"


def create_demo_user(db: Session) -> User:
    """Create demo user if it doesn't exist."""
    existing_user = db.query(User).filter(User.email == DEMO_EMAIL).first()

    if existing_user:
        print(f"Demo user already exists: {DEMO_EMAIL}")
        return existing_user

    demo_user = User(
        email=DEMO_EMAIL,
        hashed_password=hash_password(DEMO_PASSWORD),
        full_name=DEMO_FULL_NAME,
        is_active=True,
        is_verified=True,
    )

    db.add(demo_user)
    db.commit()
    db.refresh(demo_user)
    print(f"Created demo user: {DEMO_EMAIL}")
    return demo_user


def create_sample_tasks(db: Session, user_id: uuid.UUID) -> list:
    """Create sample tasks for demo user."""

    # Check if tasks already exist
    existing = db.query(Task).filter(Task.user_id == user_id).count()
    if existing > 0:
        print(f"Demo user already has {existing} tasks, skipping task creation")
        return []

    now = datetime.utcnow()

    tasks_data = [
        # High priority urgent tasks
        {"title": "Review Q4 budget proposal", "description": "Analyze and provide feedback on the quarterly budget", "priority": TaskPriority.URGENT, "status": TaskStatus.IN_PROGRESS, "due_date": now + timedelta(days=1)},
        {"title": "Fix critical bug in payment system", "description": "Users reporting failed transactions", "priority": TaskPriority.URGENT, "status": TaskStatus.TODO, "due_date": now + timedelta(hours=6)},

        # High priority tasks
        {"title": "Prepare presentation for client meeting", "description": "Create slides for the product demo", "priority": TaskPriority.HIGH, "status": TaskStatus.TODO, "due_date": now + timedelta(days=2)},
        {"title": "Complete code review for feature branch", "description": "Review PR #142 for the new dashboard", "priority": TaskPriority.HIGH, "status": TaskStatus.IN_PROGRESS, "due_date": now + timedelta(days=1)},
        {"title": "Update API documentation", "description": "Document new endpoints for v2 API", "priority": TaskPriority.HIGH, "status": TaskStatus.TODO, "due_date": now + timedelta(days=3)},

        # Medium priority tasks
        {"title": "Schedule team retrospective", "description": "Book meeting room and send invites", "priority": TaskPriority.MEDIUM, "status": TaskStatus.TODO, "due_date": now + timedelta(days=5)},
        {"title": "Research new testing framework", "description": "Evaluate Playwright vs Cypress for E2E tests", "priority": TaskPriority.MEDIUM, "status": TaskStatus.IN_PROGRESS, "due_date": now + timedelta(days=7)},
        {"title": "Optimize database queries", "description": "Profile slow queries on the tasks endpoint", "priority": TaskPriority.MEDIUM, "status": TaskStatus.TODO, "due_date": now + timedelta(days=4)},
        {"title": "Write unit tests for auth module", "description": "Increase coverage to 80%", "priority": TaskPriority.MEDIUM, "status": TaskStatus.TODO, "due_date": now + timedelta(days=6)},

        # Low priority tasks
        {"title": "Update team wiki", "description": "Add onboarding docs for new developers", "priority": TaskPriority.LOW, "status": TaskStatus.TODO, "due_date": now + timedelta(days=14)},
        {"title": "Clean up unused dependencies", "description": "Audit and remove unused npm packages", "priority": TaskPriority.LOW, "status": TaskStatus.TODO, "due_date": now + timedelta(days=10)},
        {"title": "Refactor notification service", "description": "Improve code organization", "priority": TaskPriority.LOW, "status": TaskStatus.TODO, "due_date": now + timedelta(days=21)},

        # Completed tasks
        {"title": "Set up CI/CD pipeline", "description": "Configure GitHub Actions for automated testing", "priority": TaskPriority.HIGH, "status": TaskStatus.COMPLETED, "due_date": now - timedelta(days=2)},
        {"title": "Design new login page", "description": "Create wireframes for authentication flow", "priority": TaskPriority.MEDIUM, "status": TaskStatus.COMPLETED, "due_date": now - timedelta(days=5)},
        {"title": "Fix memory leak in dashboard", "description": "Resolved useEffect cleanup issue", "priority": TaskPriority.URGENT, "status": TaskStatus.COMPLETED, "due_date": now - timedelta(days=1)},
    ]

    tasks = []
    for task_data in tasks_data:
        task = Task(
            user_id=user_id,
            title=task_data["title"],
            description=task_data["description"],
            priority=task_data["priority"],
            status=task_data["status"],
            due_date=task_data["due_date"],
        )
        db.add(task)
        tasks.append(task)

    db.commit()
    print(f"Created {len(tasks)} sample tasks")
    return tasks


def create_sample_meetings(db: Session, user_id: uuid.UUID) -> list:
    """Create sample meetings for demo user."""

    existing = db.query(Meeting).filter(Meeting.user_id == user_id).count()
    if existing > 0:
        print(f"Demo user already has {existing} meetings, skipping meeting creation")
        return []

    now = datetime.utcnow()
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)

    meetings_data = [
        # Today's meetings
        {"title": "Daily Standup", "notes": "Team sync-up meeting", "datetime_start": today + timedelta(hours=9), "datetime_end": today + timedelta(hours=9, minutes=30), "location": "Zoom"},
        {"title": "Product Review", "notes": "Review new feature specs", "datetime_start": today + timedelta(hours=14), "datetime_end": today + timedelta(hours=15), "location": "Conference Room A"},

        # Tomorrow's meetings
        {"title": "Client Demo", "notes": "Demo new dashboard to client", "datetime_start": today + timedelta(days=1, hours=10), "datetime_end": today + timedelta(days=1, hours=11), "location": "Google Meet"},
        {"title": "1:1 with Manager", "notes": "Weekly check-in", "datetime_start": today + timedelta(days=1, hours=15), "datetime_end": today + timedelta(days=1, hours=15, minutes=30), "location": "Office"},

        # This week
        {"title": "Sprint Planning", "notes": "Plan next sprint backlog", "datetime_start": today + timedelta(days=3, hours=10), "datetime_end": today + timedelta(days=3, hours=12), "location": "Teams"},
        {"title": "Design Review", "notes": "Review UI/UX designs", "datetime_start": today + timedelta(days=4, hours=14), "datetime_end": today + timedelta(days=4, hours=15), "location": "Figma"},
        {"title": "Team Retrospective", "notes": "Reflect on last sprint", "datetime_start": today + timedelta(days=5, hours=16), "datetime_end": today + timedelta(days=5, hours=17), "location": "Conference Room B"},
    ]

    meetings = []
    for meeting_data in meetings_data:
        meeting = Meeting(
            user_id=user_id,
            title=meeting_data["title"],
            notes=meeting_data.get("notes"),
            datetime_start=meeting_data["datetime_start"],
            datetime_end=meeting_data["datetime_end"],
            location=meeting_data.get("location"),
        )
        db.add(meeting)
        meetings.append(meeting)

    db.commit()
    print(f"Created {len(meetings)} sample meetings")
    return meetings


def create_sample_journals(db: Session, user_id: uuid.UUID) -> list:
    """Create sample journal entries for demo user."""

    existing = db.query(Journal).filter(Journal.user_id == user_id).count()
    if existing > 0:
        print(f"Demo user already has {existing} journals, skipping journal creation")
        return []

    now = datetime.utcnow()

    journals_data = [
        {
            "created_at": now - timedelta(days=6),
            "content": "Started the week feeling motivated. Had a productive morning session working on the new feature. Team standup was efficient today.",
            "manual_mood_score": 8.0,
            "manual_mood_emoji": "😊",
            "summary": "Productive start to the week with high motivation and good team collaboration.",
            "sentiment": Sentiment.POSITIVE,
        },
        {
            "created_at": now - timedelta(days=5),
            "content": "Challenging day debugging a complex issue. Spent most of the day investigating but finally found the root cause. Feeling accomplished but tired.",
            "manual_mood_score": 6.0,
            "manual_mood_emoji": "😐",
            "summary": "Difficult debugging session but ended with success. Mental fatigue from problem-solving.",
            "sentiment": Sentiment.MIXED,
        },
        {
            "created_at": now - timedelta(days=4),
            "content": "Great progress on the project today! The client loved the demo and gave positive feedback. Team morale is high.",
            "manual_mood_score": 9.0,
            "manual_mood_emoji": "🎉",
            "summary": "Excellent day with positive client feedback boosting team spirits.",
            "sentiment": Sentiment.POSITIVE,
        },
        {
            "created_at": now - timedelta(days=3),
            "content": "Feeling a bit overwhelmed with the workload. Need to prioritize better. Planning session helped clarify next steps.",
            "manual_mood_score": 5.0,
            "manual_mood_emoji": "😓",
            "summary": "Workload management challenges, but planning session provided clarity.",
            "sentiment": Sentiment.NEGATIVE,
        },
        {
            "created_at": now - timedelta(days=2),
            "content": "Back on track today. Completed several important tasks and helped a teammate with code review. Good work-life balance.",
            "manual_mood_score": 7.0,
            "manual_mood_emoji": "👍",
            "summary": "Balanced productive day with task completion and team support.",
            "sentiment": Sentiment.POSITIVE,
        },
        {
            "created_at": now - timedelta(days=1),
            "content": "Focused deep work session in the morning. Finished the feature ahead of schedule. Took a nice lunch break to recharge.",
            "manual_mood_score": 8.0,
            "manual_mood_emoji": "🚀",
            "summary": "Highly productive with early task completion and proper breaks.",
            "sentiment": Sentiment.POSITIVE,
        },
        {
            "created_at": now,
            "content": "Starting the day with clear goals. Looking forward to the sprint planning meeting. Energy levels are good.",
            "manual_mood_score": 7.0,
            "manual_mood_emoji": "💪",
            "summary": "Positive start with clear objectives and good energy.",
            "sentiment": Sentiment.POSITIVE,
        },
    ]

    journals = []
    for journal_data in journals_data:
        journal = Journal(
            user_id=user_id,
            content=journal_data["content"],
            manual_mood_score=journal_data["manual_mood_score"],
            manual_mood_emoji=journal_data.get("manual_mood_emoji"),
            summary=journal_data.get("summary"),
            sentiment=journal_data.get("sentiment"),
            created_at=journal_data["created_at"],
        )
        db.add(journal)
        journals.append(journal)

    db.commit()
    print(f"Created {len(journals)} sample journal entries")
    return journals


def main():
    """Main function to seed demo data."""
    print("\n" + "=" * 60)
    print("Zephyr AI Task Manager - Demo Data Seeder")
    print("=" * 60 + "\n")

    db = SessionLocal()
    try:
        # Create demo user
        user = create_demo_user(db)

        # Create sample data
        print("\nSeeding sample data...")
        create_sample_tasks(db, user.id)
        create_sample_meetings(db, user.id)
        create_sample_journals(db, user.id)

        print("\n" + "-" * 60)
        print("DEMO CREDENTIALS:")
        print("-" * 60)
        print(f"  Email:    {DEMO_EMAIL}")
        print(f"  Password: {DEMO_PASSWORD}")
        print("-" * 60)
        print("\nLogin at: http://localhost:5173/login")
        print("=" * 60 + "\n")

    except Exception as e:
        print(f"Error seeding demo data: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
