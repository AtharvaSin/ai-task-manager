"""add_ai_models

Revision ID: add_ai_models_001
Revises: 722eade2e2de
Create Date: 2025-12-01

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'add_ai_models_001'
down_revision: Union[str, None] = '722eade2e2de'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create ai_usage table (enums will be created automatically)
    op.create_table('ai_usage',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('provider', sa.Enum('OPENAI', 'GEMINI', 'CLAUDE', name='aiproviderenum'), nullable=False),
        sa.Column('feature_type', sa.Enum(
            'TASK_PARSING', 'JOURNAL_SUMMARY', 'JOURNAL_ANALYSIS',
            'DAILY_PLAN', 'WEEKLY_SUMMARY', 'MOOD_ANALYSIS',
            name='aifeatureenum'
        ), nullable=False),
        sa.Column('model_used', sa.String(length=100), nullable=False),
        sa.Column('tokens_input', sa.Integer(), nullable=False, default=0),
        sa.Column('tokens_output', sa.Integer(), nullable=False, default=0),
        sa.Column('cost_estimate', sa.Float(), nullable=False, default=0.0),
        sa.Column('request_id', sa.String(length=100), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_ai_usage_id'), 'ai_usage', ['id'], unique=False)
    op.create_index(op.f('ix_ai_usage_provider'), 'ai_usage', ['provider'], unique=False)
    op.create_index(op.f('ix_ai_usage_feature_type'), 'ai_usage', ['feature_type'], unique=False)
    op.create_index(op.f('ix_ai_usage_created_at'), 'ai_usage', ['created_at'], unique=False)

    # Create daily_plans table
    op.create_table('daily_plans',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('plan_date', sa.Date(), nullable=False),
        sa.Column('plan_content', sa.JSON(), nullable=True),
        sa.Column('task_priorities', sa.JSON(), nullable=True),
        sa.Column('time_blocks', sa.JSON(), nullable=True),
        sa.Column('energy_recommendations', sa.Text(), nullable=True),
        sa.Column('focus_areas', sa.Text(), nullable=True),
        sa.Column('breaks', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('plan_date')
    )
    op.create_index(op.f('ix_daily_plans_id'), 'daily_plans', ['id'], unique=False)
    op.create_index(op.f('ix_daily_plans_plan_date'), 'daily_plans', ['plan_date'], unique=True)

    # Create weekly_summaries table
    op.create_table('weekly_summaries',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('week_start', sa.Date(), nullable=False),
        sa.Column('week_end', sa.Date(), nullable=False),
        sa.Column('tasks_completed', sa.Integer(), nullable=False, default=0),
        sa.Column('tasks_created', sa.Integer(), nullable=False, default=0),
        sa.Column('meetings_count', sa.Integer(), nullable=False, default=0),
        sa.Column('productivity_score', sa.Float(), nullable=True),
        sa.Column('tasks_analysis', sa.JSON(), nullable=True),
        sa.Column('time_analysis', sa.JSON(), nullable=True),
        sa.Column('mood_analysis', sa.JSON(), nullable=True),
        sa.Column('achievements', sa.JSON(), nullable=True),
        sa.Column('improvements', sa.JSON(), nullable=True),
        sa.Column('recommendations', sa.JSON(), nullable=True),
        sa.Column('summary_text', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('week_start')
    )
    op.create_index(op.f('ix_weekly_summaries_id'), 'weekly_summaries', ['id'], unique=False)
    op.create_index(op.f('ix_weekly_summaries_week_start'), 'weekly_summaries', ['week_start'], unique=True)

    # Create journal_insights table
    op.create_table('journal_insights',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('journal_id', sa.Integer(), nullable=False),
        sa.Column('themes', sa.JSON(), nullable=True),
        sa.Column('mood_score', sa.Float(), nullable=True),
        sa.Column('energy_indicators', sa.JSON(), nullable=True),
        sa.Column('action_suggestions', sa.JSON(), nullable=True),
        sa.Column('patterns_detected', sa.JSON(), nullable=True),
        sa.Column('raw_analysis', sa.JSON(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['journal_id'], ['journals.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('journal_id')
    )
    op.create_index(op.f('ix_journal_insights_id'), 'journal_insights', ['id'], unique=False)
    op.create_index(op.f('ix_journal_insights_journal_id'), 'journal_insights', ['journal_id'], unique=True)


def downgrade() -> None:
    # Drop tables in reverse order
    op.drop_index(op.f('ix_journal_insights_journal_id'), table_name='journal_insights')
    op.drop_index(op.f('ix_journal_insights_id'), table_name='journal_insights')
    op.drop_table('journal_insights')

    op.drop_index(op.f('ix_weekly_summaries_week_start'), table_name='weekly_summaries')
    op.drop_index(op.f('ix_weekly_summaries_id'), table_name='weekly_summaries')
    op.drop_table('weekly_summaries')

    op.drop_index(op.f('ix_daily_plans_plan_date'), table_name='daily_plans')
    op.drop_index(op.f('ix_daily_plans_id'), table_name='daily_plans')
    op.drop_table('daily_plans')

    op.drop_index(op.f('ix_ai_usage_created_at'), table_name='ai_usage')
    op.drop_index(op.f('ix_ai_usage_feature_type'), table_name='ai_usage')
    op.drop_index(op.f('ix_ai_usage_provider'), table_name='ai_usage')
    op.drop_index(op.f('ix_ai_usage_id'), table_name='ai_usage')
    op.drop_table('ai_usage')

    # Drop enums
    sa.Enum(name='aifeatureenum').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='aiproviderenum').drop(op.get_bind(), checkfirst=True)
