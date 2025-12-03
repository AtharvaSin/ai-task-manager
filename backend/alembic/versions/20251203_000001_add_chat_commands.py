"""add_chat_commands

Add chat command feature models:
- tasksource enum for tracking how tasks were created
- source column in tasks table
- project_id column in meetings table for optional project link
- pending_commands table for storing unconfirmed commands

Revision ID: add_chat_commands
Revises: add_project_intelligence
Create Date: 2025-12-03

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'add_chat_commands'
down_revision: Union[str, None] = 'add_project_intelligence'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    conn = op.get_bind()

    # Create tasksource enum
    conn.execute(sa.text("""
        DO $$ BEGIN
            CREATE TYPE tasksource AS ENUM ('manual', 'ai_parsed', 'chat_command', 'roadmap', 'google_sync');
        EXCEPTION
            WHEN duplicate_object THEN null;
        END $$;
    """))

    # Create commandtype enum
    conn.execute(sa.text("""
        DO $$ BEGIN
            CREATE TYPE commandtype AS ENUM (
                'add_task', 'add_meeting', 'add_journal',
                'edit_roadmap', 'add_phase', 'update_phase', 'delete_phase',
                'add_milestone', 'update_milestone', 'delete_milestone',
                'reorder_phases', 'generate_research', 'query'
            );
        EXCEPTION
            WHEN duplicate_object THEN null;
        END $$;
    """))

    # Create commandstatus enum
    conn.execute(sa.text("""
        DO $$ BEGIN
            CREATE TYPE commandstatus AS ENUM ('pending', 'confirmed', 'cancelled', 'expired', 'executed', 'failed');
        EXCEPTION
            WHEN duplicate_object THEN null;
        END $$;
    """))

    # Add source column to tasks table
    op.add_column('tasks', sa.Column('source',
        postgresql.ENUM('manual', 'ai_parsed', 'chat_command', 'roadmap', 'google_sync',
            name='tasksource', create_type=False
        ), nullable=False, server_default='manual'
    ))

    # Add project_id column to meetings table
    op.add_column('meetings', sa.Column('project_id', sa.Integer(), nullable=True))
    op.create_index(op.f('ix_meetings_project_id'), 'meetings', ['project_id'], unique=False)
    op.create_foreign_key(
        'fk_meetings_project_id',
        'meetings', 'projects',
        ['project_id'], ['id'],
        ondelete='SET NULL'
    )

    # Create pending_commands table
    op.create_table('pending_commands',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('command_id', sa.String(length=36), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('project_id', sa.Integer(), nullable=False),
        sa.Column('chat_message_id', sa.Integer(), nullable=True),
        sa.Column('command_type', postgresql.ENUM(
            'add_task', 'add_meeting', 'add_journal',
            'edit_roadmap', 'add_phase', 'update_phase', 'delete_phase',
            'add_milestone', 'update_milestone', 'delete_milestone',
            'reorder_phases', 'generate_research', 'query',
            name='commandtype', create_type=False
        ), nullable=False),
        sa.Column('status', postgresql.ENUM(
            'pending', 'confirmed', 'cancelled', 'expired', 'executed', 'failed',
            name='commandstatus', create_type=False
        ), nullable=False, server_default='pending'),
        sa.Column('extracted_params', postgresql.JSON(astext_type=sa.Text()), nullable=False, server_default='{}'),
        sa.Column('confidence', sa.Float(), nullable=False, server_default='0.0'),
        sa.Column('original_message', sa.Text(), nullable=False),
        sa.Column('preview_text', sa.Text(), nullable=True),
        sa.Column('user_modifications', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('execution_result', postgresql.JSON(astext_type=sa.Text()), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('confirmed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('executed_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['chat_message_id'], ['project_chat_messages.id'], ondelete='SET NULL'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_pending_commands_id'), 'pending_commands', ['id'], unique=False)
    op.create_index(op.f('ix_pending_commands_command_id'), 'pending_commands', ['command_id'], unique=True)
    op.create_index(op.f('ix_pending_commands_user_id'), 'pending_commands', ['user_id'], unique=False)
    op.create_index(op.f('ix_pending_commands_project_id'), 'pending_commands', ['project_id'], unique=False)


def downgrade() -> None:
    # Drop pending_commands table
    op.drop_index(op.f('ix_pending_commands_project_id'), table_name='pending_commands')
    op.drop_index(op.f('ix_pending_commands_user_id'), table_name='pending_commands')
    op.drop_index(op.f('ix_pending_commands_command_id'), table_name='pending_commands')
    op.drop_index(op.f('ix_pending_commands_id'), table_name='pending_commands')
    op.drop_table('pending_commands')

    # Remove project_id from meetings
    op.drop_constraint('fk_meetings_project_id', 'meetings', type_='foreignkey')
    op.drop_index(op.f('ix_meetings_project_id'), table_name='meetings')
    op.drop_column('meetings', 'project_id')

    # Remove source column from tasks
    op.drop_column('tasks', 'source')

    # Drop enums
    sa.Enum(name='commandstatus').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='commandtype').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='tasksource').drop(op.get_bind(), checkfirst=True)
