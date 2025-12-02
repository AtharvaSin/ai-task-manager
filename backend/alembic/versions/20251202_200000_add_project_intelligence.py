"""add_project_intelligence

Add Project Intelligence feature models:
- projects table for project management
- project_chat_messages table for AI chat history
- project_roadmaps table for AI-generated roadmaps
- project_id foreign key in tasks table

Revision ID: add_project_intelligence
Revises: add_user_uuid_sync
Create Date: 2025-12-02

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'add_project_intelligence'
down_revision: Union[str, None] = 'add_user_uuid_sync'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create enum types using raw SQL to avoid SQLAlchemy auto-creation issues
    conn = op.get_bind()

    # Create projectstatus enum if not exists
    conn.execute(sa.text("""
        DO $$ BEGIN
            CREATE TYPE projectstatus AS ENUM ('ideation', 'planning', 'in_progress', 'on_hold', 'completed', 'archived');
        EXCEPTION
            WHEN duplicate_object THEN null;
        END $$;
    """))

    # Create messagerole enum if not exists
    conn.execute(sa.text("""
        DO $$ BEGIN
            CREATE TYPE messagerole AS ENUM ('user', 'assistant', 'system');
        EXCEPTION
            WHEN duplicate_object THEN null;
        END $$;
    """))

    # Create projects table - use postgresql.ENUM to reference existing type
    op.create_table('projects',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(length=255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('goals', sa.Text(), nullable=True),
        sa.Column('status', postgresql.ENUM('ideation', 'planning', 'in_progress', 'on_hold', 'completed', 'archived',
            name='projectstatus', create_type=False
        ), nullable=False, server_default='ideation'),
        sa.Column('ai_context_summary', sa.Text(), nullable=True),
        sa.Column('research_report', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('color', sa.String(length=7), nullable=False, server_default='#7C3AED'),
        sa.Column('icon', sa.String(length=50), nullable=False, server_default='folder'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_projects_id'), 'projects', ['id'], unique=False)
    op.create_index(op.f('ix_projects_user_id'), 'projects', ['user_id'], unique=False)

    # Create project_chat_messages table
    op.create_table('project_chat_messages',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('project_id', sa.Integer(), nullable=False),
        sa.Column('role', postgresql.ENUM('user', 'assistant', 'system', name='messagerole', create_type=False), nullable=False),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('is_condensed', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('condensed_into_id', sa.Integer(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['condensed_into_id'], ['project_chat_messages.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_project_chat_messages_id'), 'project_chat_messages', ['id'], unique=False)
    op.create_index(op.f('ix_project_chat_messages_project_id'), 'project_chat_messages', ['project_id'], unique=False)

    # Create project_roadmaps table
    op.create_table('project_roadmaps',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('project_id', sa.Integer(), nullable=False),
        sa.Column('phases', postgresql.JSON(astext_type=sa.Text()), nullable=False, server_default='[]'),
        sa.Column('risks', postgresql.JSON(astext_type=sa.Text()), nullable=False, server_default='[]'),
        sa.Column('dependencies', postgresql.JSON(astext_type=sa.Text()), nullable=False, server_default='[]'),
        sa.Column('recommendations', sa.Text(), nullable=True),
        sa.Column('version', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('project_id')
    )
    op.create_index(op.f('ix_project_roadmaps_id'), 'project_roadmaps', ['id'], unique=False)
    op.create_index(op.f('ix_project_roadmaps_project_id'), 'project_roadmaps', ['project_id'], unique=True)

    # Add project_id foreign key to tasks table
    op.add_column('tasks', sa.Column('project_id', sa.Integer(), nullable=True))
    op.add_column('tasks', sa.Column('roadmap_phase', sa.String(length=100), nullable=True))
    op.add_column('tasks', sa.Column('roadmap_milestone', sa.String(length=255), nullable=True))
    op.create_index(op.f('ix_tasks_project_id'), 'tasks', ['project_id'], unique=False)
    op.create_foreign_key(
        'fk_tasks_project_id',
        'tasks', 'projects',
        ['project_id'], ['id'],
        ondelete='SET NULL'
    )


def downgrade() -> None:
    # Remove project relationship from tasks
    op.drop_constraint('fk_tasks_project_id', 'tasks', type_='foreignkey')
    op.drop_index(op.f('ix_tasks_project_id'), table_name='tasks')
    op.drop_column('tasks', 'roadmap_milestone')
    op.drop_column('tasks', 'roadmap_phase')
    op.drop_column('tasks', 'project_id')

    # Drop project_roadmaps table
    op.drop_index(op.f('ix_project_roadmaps_project_id'), table_name='project_roadmaps')
    op.drop_index(op.f('ix_project_roadmaps_id'), table_name='project_roadmaps')
    op.drop_table('project_roadmaps')

    # Drop project_chat_messages table
    op.drop_index(op.f('ix_project_chat_messages_project_id'), table_name='project_chat_messages')
    op.drop_index(op.f('ix_project_chat_messages_id'), table_name='project_chat_messages')
    op.drop_table('project_chat_messages')

    # Drop projects table
    op.drop_index(op.f('ix_projects_user_id'), table_name='projects')
    op.drop_index(op.f('ix_projects_id'), table_name='projects')
    op.drop_table('projects')

    # Drop enums
    sa.Enum(name='messagerole').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='projectstatus').drop(op.get_bind(), checkfirst=True)
