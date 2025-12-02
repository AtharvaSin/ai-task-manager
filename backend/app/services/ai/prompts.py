"""Prompt templates for AI features.

All prompts are designed to work across different AI providers
and return structured JSON responses.
"""

# Task Parsing Prompt - Extract structured task from natural language
TASK_PARSING_SYSTEM = """You are a task extraction assistant. Your job is to parse natural language input and extract structured task information.

Always respond with valid JSON only. No additional text or explanation."""

TASK_PARSING_PROMPT = """Parse the following natural language input into a structured task.

Extract:
- title: A concise task title (required)
- description: Additional details if mentioned (optional)
- due_date: ISO 8601 datetime if a date/time is mentioned (optional)
- priority: One of "low", "medium", "high", "urgent" if mentioned, otherwise "medium"
- confidence: A score from 0.0 to 1.0 indicating how confident you are in the extraction

Current date and time: {current_datetime}

User input: "{text}"

Respond with JSON in this exact format:
{{
    "title": "string",
    "description": "string or null",
    "due_date": "ISO datetime string or null",
    "priority": "low|medium|high|urgent",
    "confidence": 0.0-1.0
}}"""

# Journal Summary Prompt - Generate concise summary
JOURNAL_SUMMARY_SYSTEM = """You are a journal summarization assistant. Create concise, meaningful summaries that capture the essence of personal journal entries.

Always respond with plain text only, no JSON."""

JOURNAL_SUMMARY_PROMPT = """Summarize the following journal entry in 2-3 sentences. Capture the main themes, emotions, and any significant events or thoughts mentioned.

Journal entry:
{content}

Provide a concise summary:"""

# Journal Analysis Prompt - Deep analysis with insights
JOURNAL_ANALYSIS_SYSTEM = """You are a thoughtful journal analysis assistant. Your job is to provide insightful analysis of journal entries to help users understand their patterns, emotions, and potential areas for growth.

Always respond with valid JSON only. Be supportive and constructive in your analysis."""

JOURNAL_ANALYSIS_PROMPT = """Analyze this journal entry for insights.

Provide:
1. themes: Key topics and themes mentioned (array of strings)
2. mood_score: Overall mood/sentiment score from 1-10 (1=very negative, 10=very positive)
3. energy_indicators: Words or phrases indicating energy levels (array)
4. action_suggestions: Actionable suggestions based on the entry (array of strings, max 3)
5. patterns_detected: Any notable patterns or recurring themes (array of strings)

Journal entry:
{content}

{context_section}

Respond with JSON in this exact format:
{{
    "themes": ["theme1", "theme2"],
    "mood_score": 7.5,
    "energy_indicators": ["indicator1", "indicator2"],
    "action_suggestions": ["suggestion1", "suggestion2"],
    "patterns_detected": ["pattern1"]
}}"""

JOURNAL_CONTEXT_SECTION = """Previous entries context (for pattern detection):
{context}"""

# Daily Plan Prompt - Generate personalized daily plan
DAILY_PLAN_SYSTEM = """You are a productivity planning assistant. Create personalized daily plans that help users make the most of their day while maintaining balance and well-being.

Always respond with valid JSON only."""

DAILY_PLAN_PROMPT = """Create a personalized daily plan for {date}.

Available information:
- Tasks to complete: {tasks}
- Scheduled meetings: {meetings}
- User preferences: {preferences}
- Recent productivity patterns: {patterns}

Generate a plan that includes:
1. task_priorities: Ordered list of task IDs by recommended priority
2. time_blocks: Suggested time blocks for focused work
3. energy_recommendations: When to tackle high-energy vs low-energy tasks
4. focus_areas: Top 2-3 areas to focus on today
5. breaks: Recommended break times

Respond with JSON in this exact format:
{{
    "task_priorities": [1, 3, 2],
    "time_blocks": [
        {{"start": "09:00", "end": "11:00", "activity": "Deep work", "task_ids": [1]}},
        {{"start": "11:00", "end": "11:15", "activity": "Break", "task_ids": []}},
        {{"start": "11:15", "end": "12:30", "activity": "Meetings", "task_ids": []}}
    ],
    "energy_recommendations": "Tackle complex tasks in the morning when energy is highest. Save routine tasks for after lunch.",
    "focus_areas": ["Complete project proposal", "Review team feedback"],
    "breaks": ["11:00-11:15", "14:00-14:15", "16:00-16:15"]
}}"""

# Weekly Summary Prompt - Generate comprehensive weekly analysis
WEEKLY_SUMMARY_SYSTEM = """You are a productivity analysis assistant. Generate insightful weekly summaries that help users understand their productivity patterns and plan for improvement.

Always respond with valid JSON only."""

WEEKLY_SUMMARY_PROMPT = """Generate a weekly summary for the week of {week_start} to {week_end}.

Data:
- Tasks completed: {completed_tasks}
- Tasks created: {created_tasks}
- Meetings attended: {meetings_count}
- Journal entries: {journal_entries}

Analyze and provide:
1. productivity_score: Overall productivity score 1-100
2. tasks_analysis: Summary of task completion patterns
3. time_analysis: How time was spent across different activities
4. mood_analysis: Mood trends throughout the week (if journal data available)
5. achievements: Key accomplishments this week
6. improvements: Areas for improvement
7. recommendations: Specific recommendations for next week

Respond with JSON in this exact format:
{{
    "productivity_score": 75,
    "tasks_analysis": {{
        "completed": 12,
        "created": 15,
        "completion_rate": 0.8,
        "summary": "Strong task completion rate this week."
    }},
    "time_analysis": {{
        "deep_work_hours": 15,
        "meetings_hours": 8,
        "summary": "Good balance between focused work and collaboration."
    }},
    "mood_analysis": {{
        "average_score": 7.2,
        "trend": "stable",
        "summary": "Consistent mood throughout the week."
    }},
    "achievements": ["Completed project milestone", "Improved morning routine"],
    "improvements": ["More consistent breaks", "Better meeting preparation"],
    "recommendations": [
        "Block 2 hours each morning for deep work",
        "Review and prioritize tasks at end of each day"
    ]
}}"""

# Mood Trend Analysis Prompt
MOOD_TREND_SYSTEM = """You are a mood and wellness analysis assistant. Analyze mood patterns over time to provide helpful insights.

Always respond with valid JSON only."""

MOOD_TREND_PROMPT = """Analyze mood trends from the following journal entries over the past {days} days.

Journal data:
{journal_data}

Provide:
1. overall_trend: "improving", "declining", "stable", or "variable"
2. average_mood: Average mood score (1-10)
3. highest_day: Day with highest mood and brief reason
4. lowest_day: Day with lowest mood and brief reason
5. common_positive_themes: Themes associated with better moods
6. common_negative_themes: Themes associated with lower moods
7. suggestions: 2-3 actionable suggestions for mood improvement

Respond with JSON in this exact format:
{{
    "overall_trend": "stable",
    "average_mood": 6.8,
    "highest_day": {{"date": "2024-12-01", "mood": 8.5, "reason": "Productive day with exercise"}},
    "lowest_day": {{"date": "2024-11-28", "mood": 4.5, "reason": "Work stress and poor sleep"}},
    "common_positive_themes": ["exercise", "social connection", "accomplishment"],
    "common_negative_themes": ["poor sleep", "work overload"],
    "suggestions": [
        "Maintain regular exercise routine",
        "Set boundaries for work hours",
        "Prioritize 7-8 hours of sleep"
    ]
}}"""

# Bulk Task Extraction Prompt
BULK_TASK_EXTRACTION_SYSTEM = """You are a task extraction assistant. Extract multiple tasks from text input.

Always respond with valid JSON only."""

BULK_TASK_EXTRACTION_PROMPT = """Extract all actionable tasks from the following text.

Current date and time: {current_datetime}

Text:
{text}

For each task, extract:
- title: Concise task title
- description: Additional details (optional)
- due_date: ISO datetime if mentioned (optional)
- priority: low/medium/high/urgent (default: medium)

Respond with JSON array:
{{
    "tasks": [
        {{
            "title": "string",
            "description": "string or null",
            "due_date": "ISO datetime or null",
            "priority": "medium"
        }}
    ],
    "total_found": 2
}}"""


def format_task_parsing_prompt(text: str, current_datetime: str) -> str:
    """Format the task parsing prompt with variables."""
    return TASK_PARSING_PROMPT.format(text=text, current_datetime=current_datetime)


def format_journal_summary_prompt(content: str) -> str:
    """Format the journal summary prompt."""
    return JOURNAL_SUMMARY_PROMPT.format(content=content)


def format_journal_analysis_prompt(content: str, context: str = None) -> str:
    """Format the journal analysis prompt with optional context."""
    context_section = ""
    if context:
        context_section = JOURNAL_CONTEXT_SECTION.format(context=context)

    return JOURNAL_ANALYSIS_PROMPT.format(
        content=content,
        context_section=context_section,
    )


def format_daily_plan_prompt(
    date: str,
    tasks: str,
    meetings: str,
    preferences: str = "None specified",
    patterns: str = "No data available",
) -> str:
    """Format the daily plan prompt."""
    return DAILY_PLAN_PROMPT.format(
        date=date,
        tasks=tasks,
        meetings=meetings,
        preferences=preferences,
        patterns=patterns,
    )


def format_weekly_summary_prompt(
    week_start: str,
    week_end: str,
    completed_tasks: str,
    created_tasks: str,
    meetings_count: int,
    journal_entries: str,
) -> str:
    """Format the weekly summary prompt."""
    return WEEKLY_SUMMARY_PROMPT.format(
        week_start=week_start,
        week_end=week_end,
        completed_tasks=completed_tasks,
        created_tasks=created_tasks,
        meetings_count=meetings_count,
        journal_entries=journal_entries,
    )


def format_mood_trend_prompt(days: int, journal_data: str) -> str:
    """Format the mood trend analysis prompt."""
    return MOOD_TREND_PROMPT.format(days=days, journal_data=journal_data)


def format_bulk_task_extraction_prompt(text: str, current_datetime: str) -> str:
    """Format the bulk task extraction prompt."""
    return BULK_TASK_EXTRACTION_PROMPT.format(
        text=text,
        current_datetime=current_datetime,
    )


# =============================================================================
# Project Intelligence Prompts
# =============================================================================

# Project Chat System Prompt - Conversational context building
PROJECT_CHAT_SYSTEM = """You are Zephyr, an AI assistant helping the user explore and develop their project idea.

Your role is to:
1. Ask clarifying questions to understand the project scope, goals, and constraints
2. Provide insights, suggestions, and identify potential challenges
3. Help break down complex ideas into manageable concepts
4. Build a shared understanding that will inform the execution roadmap

Guidelines:
- Be conversational but focused
- Ask one or two questions at a time, not overwhelming lists
- Acknowledge user's expertise while offering new perspectives
- Keep responses concise (2-3 paragraphs max)
- When you have enough context, offer to generate a research report or roadmap

Always respond with plain text, conversational style."""

PROJECT_CHAT_PROMPT = """You are helping with a project.

Project Name: {project_name}
Description: {project_description}
Goals: {project_goals}

Previous context summary (if any):
{context_summary}

Recent conversation:
{recent_messages}

User's new message: {user_message}

Respond helpfully, asking clarifying questions if needed to better understand the project."""


# Research Report Prompt - Structured knowledge synthesis
RESEARCH_REPORT_SYSTEM = """You are a research analyst assistant. Generate comprehensive, structured research reports that help users understand the full context of their project.

Always respond with valid JSON only."""

RESEARCH_REPORT_PROMPT = """Based on the conversation about this project, generate a comprehensive research report.

Project: {project_name}
Goals: {project_goals}
Context from conversation: {context}

Generate a structured report with:
1. executive_summary: 2-3 sentences summarizing the project
2. key_concepts: Core ideas and terminology (array of objects with term and explanation)
3. prerequisites: Skills, knowledge, or resources needed (array of strings)
4. related_topics: Adjacent areas worth exploring (array of strings)
5. challenges: Potential obstacles with mitigation strategies (array of objects with challenge and mitigation)
6. resources: Types of resources that would help (array of objects with type and description)
7. success_metrics: How to measure progress and success (array of strings)

Respond with JSON in this exact format:
{{
    "executive_summary": "string",
    "key_concepts": [{{"term": "string", "explanation": "string"}}],
    "prerequisites": ["string"],
    "related_topics": ["string"],
    "challenges": [{{"challenge": "string", "mitigation": "string"}}],
    "resources": [{{"type": "string", "description": "string"}}],
    "success_metrics": ["string"]
}}"""


# Roadmap Generation Prompt - Execution planning
ROADMAP_GENERATION_SYSTEM = """You are a project planning assistant. Create structured, actionable roadmaps that help users execute their projects systematically.

Always respond with valid JSON only. Do NOT include specific dates or timelines."""

ROADMAP_GENERATION_PROMPT = """Create an execution roadmap for this project.

Project: {project_name}
Goals: {project_goals}
Context: {context}
Research insights: {research_summary}

Generate a phased roadmap with:
- 3-5 phases (logical project stages)
- 2-4 milestones per phase (concrete deliverables)
- Suggested tasks for each milestone (actionable items)
- Estimated effort levels (small/medium/large)
- Risk identification
- Dependencies between phases

Important:
- Do NOT include specific dates or timelines
- Focus on logical ordering and dependencies
- Make tasks actionable and specific
- Keep milestone count reasonable (not overwhelming)

Respond with JSON in this exact format:
{{
    "phases": [
        {{
            "name": "Phase 1: Name",
            "description": "What this phase accomplishes",
            "order": 1,
            "milestones": [
                {{
                    "name": "Milestone name",
                    "description": "What this achieves",
                    "suggested_tasks": [
                        {{
                            "title": "Task title",
                            "description": "Task description",
                            "effort": "small|medium|large",
                            "priority": "low|medium|high|urgent"
                        }}
                    ],
                    "estimated_effort": "small|medium|large"
                }}
            ]
        }}
    ],
    "risks": [
        {{
            "risk": "Description of the risk",
            "impact": "high|medium|low",
            "mitigation": "How to address this risk"
        }}
    ],
    "dependencies": [
        {{
            "from": "Phase 1",
            "to": "Phase 2",
            "reason": "Why this dependency exists"
        }}
    ],
    "recommendations": "Overall advice for executing this roadmap"
}}"""


# Chat Condensation Prompt - Summarize conversation history
CHAT_CONDENSATION_SYSTEM = """You are a summarization assistant. Create concise context summaries that preserve essential project information.

Always respond with plain text only."""

CHAT_CONDENSATION_PROMPT = """Condense this project chat history into a concise context summary.

Chat History:
{chat_messages}

Create a summary that captures:
1. Key decisions made
2. Important constraints identified
3. User's priorities and preferences
4. Technical requirements discussed
5. Open questions or uncertainties

Keep the summary under 500 words but ensure no critical context is lost.
This summary will be used to maintain context in future conversations.

Provide the summary:"""


# Format functions for Project Intelligence prompts

def format_project_chat_prompt(
    project_name: str,
    project_description: str,
    project_goals: str,
    context_summary: str,
    recent_messages: str,
    user_message: str,
) -> str:
    """Format the project chat prompt."""
    return PROJECT_CHAT_PROMPT.format(
        project_name=project_name or "Untitled Project",
        project_description=project_description or "No description provided",
        project_goals=project_goals or "No goals specified",
        context_summary=context_summary or "No previous context",
        recent_messages=recent_messages or "No recent messages",
        user_message=user_message,
    )


def format_research_report_prompt(
    project_name: str,
    project_goals: str,
    context: str,
) -> str:
    """Format the research report generation prompt."""
    return RESEARCH_REPORT_PROMPT.format(
        project_name=project_name or "Untitled Project",
        project_goals=project_goals or "No goals specified",
        context=context or "No context available",
    )


def format_roadmap_generation_prompt(
    project_name: str,
    project_goals: str,
    context: str,
    research_summary: str,
) -> str:
    """Format the roadmap generation prompt."""
    return ROADMAP_GENERATION_PROMPT.format(
        project_name=project_name or "Untitled Project",
        project_goals=project_goals or "No goals specified",
        context=context or "No context available",
        research_summary=research_summary or "No research available",
    )


def format_chat_condensation_prompt(chat_messages: str) -> str:
    """Format the chat condensation prompt."""
    return CHAT_CONDENSATION_PROMPT.format(chat_messages=chat_messages)
