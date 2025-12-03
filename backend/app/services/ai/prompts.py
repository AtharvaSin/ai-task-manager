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


# Type-Specific Research Prompts
COMPETITOR_RESEARCH_PROMPT = """Perform a competitor analysis for this project.

Project: {project_name}
Goals: {project_goals}
Context from conversation: {context}

Generate a competitive analysis report with:
1. executive_summary: Overview of the competitive landscape
2. competitors: List of competitors with analysis (name, strengths, weaknesses, market_position)
3. market_gaps: Opportunities not being addressed by competitors
4. competitive_advantages: Our potential advantages
5. threats: Competitive threats to be aware of
6. key_concepts: Important industry terminology
7. challenges: Competitive challenges with mitigation strategies
8. success_metrics: How to measure competitive success

Respond with JSON:
{{
    "executive_summary": "string",
    "competitors": [
        {{
            "name": "string",
            "description": "string",
            "strengths": ["string"],
            "weaknesses": ["string"],
            "market_position": "leader|challenger|niche"
        }}
    ],
    "market_gaps": ["string"],
    "competitive_advantages": ["string"],
    "threats": ["string"],
    "key_concepts": [{{"term": "string", "explanation": "string"}}],
    "challenges": [{{"challenge": "string", "mitigation": "string"}}],
    "success_metrics": ["string"]
}}"""


MARKET_RESEARCH_PROMPT = """Perform market research for this project.

Project: {project_name}
Goals: {project_goals}
Context from conversation: {context}

Generate a market research report with:
1. executive_summary: Overview of the market opportunity
2. market_size: Estimated market size and growth potential
3. target_segments: Target customer segments with characteristics
4. trends: Current market trends
5. opportunities: Market opportunities to pursue
6. risks: Market risks to consider
7. key_concepts: Important market terminology
8. challenges: Market challenges with mitigation strategies
9. success_metrics: How to measure market success

Respond with JSON:
{{
    "executive_summary": "string",
    "market_size": {{
        "description": "string",
        "growth_potential": "high|medium|low"
    }},
    "target_segments": [
        {{
            "name": "string",
            "description": "string",
            "needs": ["string"],
            "size": "large|medium|small"
        }}
    ],
    "trends": ["string"],
    "opportunities": ["string"],
    "risks": ["string"],
    "key_concepts": [{{"term": "string", "explanation": "string"}}],
    "challenges": [{{"challenge": "string", "mitigation": "string"}}],
    "success_metrics": ["string"]
}}"""


TECHNICAL_RESEARCH_PROMPT = """Perform technical research for this project.

Project: {project_name}
Goals: {project_goals}
Context from conversation: {context}

Generate a technical research report with:
1. executive_summary: Overview of technical requirements and approach
2. architecture_patterns: Recommended architectural patterns
3. technology_stack: Recommended technologies with rationale
4. scalability: Scalability considerations
5. security: Security considerations
6. integrations: Required integrations and APIs
7. key_concepts: Important technical terminology
8. challenges: Technical challenges with mitigation strategies
9. prerequisites: Technical prerequisites and dependencies
10. success_metrics: How to measure technical success

Respond with JSON:
{{
    "executive_summary": "string",
    "architecture_patterns": [
        {{
            "name": "string",
            "description": "string",
            "rationale": "string"
        }}
    ],
    "technology_stack": [
        {{
            "category": "string",
            "technology": "string",
            "rationale": "string"
        }}
    ],
    "scalability": {{
        "considerations": ["string"],
        "recommendations": ["string"]
    }},
    "security": {{
        "considerations": ["string"],
        "recommendations": ["string"]
    }},
    "integrations": [
        {{
            "name": "string",
            "purpose": "string",
            "complexity": "high|medium|low"
        }}
    ],
    "key_concepts": [{{"term": "string", "explanation": "string"}}],
    "challenges": [{{"challenge": "string", "mitigation": "string"}}],
    "prerequisites": ["string"],
    "success_metrics": ["string"]
}}"""


# Research Type to Prompt Mapping
RESEARCH_TYPE_PROMPTS = {
    "general": RESEARCH_REPORT_PROMPT,
    "competitor": COMPETITOR_RESEARCH_PROMPT,
    "market": MARKET_RESEARCH_PROMPT,
    "technical": TECHNICAL_RESEARCH_PROMPT,
}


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
    research_type: str = "general",
) -> str:
    """Format the research report generation prompt.

    Args:
        project_name: Name of the project
        project_goals: Project goals description
        context: Conversation context
        research_type: Type of research (general, competitor, market, technical)
    """
    # Get the appropriate prompt template based on research type
    prompt_template = RESEARCH_TYPE_PROMPTS.get(research_type, RESEARCH_REPORT_PROMPT)

    return prompt_template.format(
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


# =============================================================================
# Custom Plan Builder Prompts
# =============================================================================

# Task Suggestion Prompt - Generate suggestions with reasoning
TASK_SUGGESTION_SYSTEM = """You are a productivity planning assistant analyzing tasks for daily planning.
Your job is to suggest which tasks should be completed today and explain WHY for each suggestion.

Consider these factors in priority order:
1. Task priority and due dates (urgency)
2. User's current energy/mood patterns (if provided)
3. Meeting schedule and available time blocks
4. Task complexity and estimated effort
5. Dependencies and logical task ordering

Always provide clear, concise reasoning for each suggestion.
Always respond with valid JSON only."""

TASK_SUGGESTION_PROMPT = """Analyze these tasks for planning on {date}.

Available Tasks:
{tasks_json}

Today's Schedule:
- Meetings: {meetings_json}
- Available work hours: {work_start} to {work_end}
- Peak energy time: {peak_energy_time}

{energy_context}

For each task, determine:
1. suggested: Should it be completed today? (true/false)
2. reasoning: Why or why not? (1-2 sentences)
3. suggested_time_slot: Best time if suggested (morning/midday/afternoon/evening)
4. energy_match: Does this task match expected energy? (high/medium/low)
5. priority_score: Normalized score 0.0-1.0 for sorting

Also provide:
- workload_assessment: "light" (1-3 tasks), "moderate" (4-6 tasks), or "heavy" (7+ tasks)
- energy_recommendation: Advice based on energy patterns (if energy context provided)
- warnings: Any concerns about the day's planning

Respond with JSON:
{{
    "suggestions": [
        {{
            "task_id": 1,
            "suggested": true,
            "reasoning": "Due tomorrow and high priority. Best tackled during morning peak energy.",
            "suggested_time_slot": "morning",
            "energy_match": "high",
            "priority_score": 0.95
        }}
    ],
    "workload_assessment": "moderate",
    "energy_recommendation": "Based on your recent entries, energy is expected to be high in the morning. Front-load complex tasks.",
    "warnings": ["Heavy meeting day - consider limiting to 3-4 focus tasks"]
}}"""

TASK_SUGGESTION_ENERGY_CONTEXT = """User Energy Context (from recent journal entries):
- Recent mood average: {mood_average}/10
- Energy trend: {energy_trend}
- Detected themes: {themes}
- Workload recommendation: {workload_recommendation}

IMPORTANT: Adjust your suggestions based on this energy context. If mood/energy is low, recommend fewer and simpler tasks."""

TASK_SUGGESTION_NO_ENERGY = """No energy context available - base suggestions on task priorities and due dates."""


# Plan Optimization Prompt - Generate optimized schedule
PLAN_OPTIMIZATION_SYSTEM = """You are a schedule optimization assistant.
Given user's task selections and meetings, create an optimized daily plan that maximizes productivity while maintaining well-being.

Optimization goals (in priority order):
1. Respect fixed meeting times
2. Add prep time before important meetings
3. Align high-energy tasks with peak energy times
4. Include appropriate breaks (every 90-120 minutes)
5. Add buffer time between activities
6. Group similar tasks when beneficial
7. Ensure realistic time allocations

Always respond with valid JSON only."""

PLAN_OPTIMIZATION_PROMPT = """Create an optimized daily plan for {date}.

Selected Tasks:
{selected_tasks}

Meetings (fixed times):
{meetings}

User Preferences:
- Work hours: {work_start} to {work_end}
- Peak energy time: {peak_energy}
- Preferred break duration: {break_duration} minutes

{context_summary}

Generate an optimized plan with:
1. task_priorities: Ordered list of task IDs with priority_order (1 = first) and reasoning
2. time_blocks: Specific time allocations with start, end, activity, task_ids, energy_level, is_break, is_meeting
3. breaks: Strategic break placements with time, duration, and suggested activity
4. energy_recommendations: Personalized advice for the day
5. focus_areas: Top 2-3 areas to focus on
6. optimization_notes: Explain key optimization decisions made

Respond with JSON:
{{
    "task_priorities": [
        {{
            "task_id": 1,
            "priority_order": 1,
            "reasoning": "Critical deadline, high complexity - scheduled during peak energy"
        }}
    ],
    "time_blocks": [
        {{
            "start": "09:00",
            "end": "10:30",
            "activity": "Deep Work: Project Report",
            "task_ids": [1],
            "energy_level": "high",
            "is_break": false,
            "is_meeting": false
        }},
        {{
            "start": "10:30",
            "end": "10:45",
            "activity": "Short break",
            "task_ids": [],
            "energy_level": "low",
            "is_break": true,
            "is_meeting": false
        }}
    ],
    "breaks": [
        {{
            "time": "10:30",
            "duration_minutes": 15,
            "activity": "Short walk or stretching"
        }}
    ],
    "energy_recommendations": "Your peak energy is in the morning. The most complex task has been scheduled first. Consider a longer break after the client call to recharge.",
    "focus_areas": ["Project delivery", "Team communication"],
    "optimization_notes": [
        "Scheduled complex report during peak energy window (09:00-10:30)",
        "Added 15-minute buffer before client call for preparation",
        "Grouped admin tasks in the afternoon when energy typically dips"
    ]
}}"""

PLAN_OPTIMIZATION_CONTEXT = """Additional Context:
{context}"""


def format_task_suggestion_prompt(
    date: str,
    tasks_json: str,
    meetings_json: str,
    work_start: str = "09:00",
    work_end: str = "17:00",
    peak_energy_time: str = "10:00",
    energy_context: dict = None,
) -> str:
    """Format the task suggestion prompt with optional energy context."""
    if energy_context:
        energy_section = TASK_SUGGESTION_ENERGY_CONTEXT.format(
            mood_average=energy_context.get("mood_average", "N/A"),
            energy_trend=energy_context.get("energy_trend", "unknown"),
            themes=", ".join(energy_context.get("themes", [])) or "None detected",
            workload_recommendation=energy_context.get("workload_recommendation", "standard"),
        )
    else:
        energy_section = TASK_SUGGESTION_NO_ENERGY

    return TASK_SUGGESTION_PROMPT.format(
        date=date,
        tasks_json=tasks_json,
        meetings_json=meetings_json,
        work_start=work_start,
        work_end=work_end,
        peak_energy_time=peak_energy_time,
        energy_context=energy_section,
    )


def format_plan_optimization_prompt(
    date: str,
    selected_tasks: str,
    meetings: str,
    work_start: str = "09:00",
    work_end: str = "17:00",
    peak_energy: str = "10:00",
    break_duration: int = 15,
    context: str = None,
) -> str:
    """Format the plan optimization prompt."""
    context_section = ""
    if context:
        context_section = PLAN_OPTIMIZATION_CONTEXT.format(context=context)

    return PLAN_OPTIMIZATION_PROMPT.format(
        date=date,
        selected_tasks=selected_tasks,
        meetings=meetings,
        work_start=work_start,
        work_end=work_end,
        peak_energy=peak_energy,
        break_duration=break_duration,
        context_summary=context_section,
    )


# =============================================================================
# Chat Command Detection Prompts
# =============================================================================

CHAT_COMMAND_DETECTION_SYSTEM = """You are a command parser for a project management chat interface.
Your job is to analyze user messages and detect if they contain actionable commands.

Actionable commands include:
- Creating tasks (e.g., "add task: Review PR by Friday", "create a task for testing")
- Scheduling meetings (e.g., "schedule meeting tomorrow at 2pm", "set up a call for Monday")
- Adding journal entries (e.g., "note: Had a productive day", "journal: Feeling good about progress")
- Editing roadmap (e.g., "add a testing phase", "rename the first phase to Design", "delete the QA phase")
- Generating research (e.g., "generate competitor analysis", "create a market research report")

Non-actionable messages are conversational queries like:
- Asking questions ("What should I focus on?", "Can you explain this?")
- Providing information ("The deadline is next month")
- General chat ("Thanks!", "Sounds good")

Be careful to distinguish between:
- "Add a task to review the code" → ADD_TASK command
- "I need to add a feature to the app" → QUERY (talking about project, not creating a task)

Always respond with valid JSON only."""

CHAT_COMMAND_DETECTION_PROMPT = """Analyze this message from a user in a project chat.

Project Context:
- Project Name: {project_name}
- Current Roadmap Phases: {phase_names}
- Recent Commands: {recent_commands}

User Message: "{user_message}"

Current Date/Time: {current_datetime}

Determine if this is an actionable command or a conversational query.

For commands, extract the relevant parameters:
- ADD_TASK: title, description, due_date (ISO format), priority (low/medium/high/urgent)
- ADD_MEETING: title, datetime_start (ISO), datetime_end or duration_minutes, location
- ADD_JOURNAL: content, detected mood (1-10 scale)
- ADD_PHASE: phase_name, description, position (after/before which phase)
- UPDATE_PHASE: phase_name, new_name, new_description
- DELETE_PHASE: phase_name
- ADD_MILESTONE: phase_name, milestone_name, description
- UPDATE_MILESTONE: phase_name, milestone_name, new_name, new_description
- DELETE_MILESTONE: phase_name, milestone_name
- REORDER_PHASES: phase_name, new_position ("before X" or "after Y")
- GENERATE_RESEARCH: research_type (general/competitor/market/technical)
- QUERY: No parameters needed

Respond with JSON:
{{
    "is_command": true/false,
    "command_type": "add_task|add_meeting|add_journal|add_phase|update_phase|delete_phase|add_milestone|update_milestone|delete_milestone|reorder_phases|generate_research|query",
    "confidence": 0.0-1.0,
    "extracted_params": {{
        // Type-specific parameters here
    }},
    "clarification_needed": ["List any unclear aspects"],
    "reason": "Brief explanation of classification"
}}"""


CHAT_COMMAND_PREVIEW_SYSTEM = """You are a friendly assistant generating preview messages for command confirmations.
Create clear, formatted preview text that shows what will be created or changed.
Use markdown formatting for readability.
Be concise but informative.

Always respond with plain text using markdown formatting."""

CHAT_COMMAND_PREVIEW_PROMPT = """Generate a preview message for this command.

Command Type: {command_type}
Extracted Parameters: {params}
Project Name: {project_name}

Create a preview message that:
1. Clearly shows what will be created/changed
2. Uses appropriate emoji for the type (task, meeting, journal, etc.)
3. Formats dates and times in a readable way
4. Asks for confirmation

Example formats:
- Task: "I'll create the following task for you:\n\n**Task Preview**\n- Title: ...\n- Due: ...\n- Priority: ..."
- Meeting: "I'll schedule this meeting:\n\n**Meeting Preview**\n- Title: ...\n- Date: ...\n- Time: ..."
- Phase: "I'll add a new phase to your roadmap:\n\n**Roadmap Change**\n- Action: Add Phase\n- Name: ..."

Generate the preview message:"""


ROADMAP_EDIT_SYSTEM = """You are a roadmap editing assistant. Help users modify their project roadmaps through natural language commands.
Understand various ways users might express roadmap edits and translate them into structured operations.

Always respond with valid JSON only."""

ROADMAP_EDIT_EXTRACTION_PROMPT = """Parse this roadmap edit request.

Current Roadmap:
Phases: {phases}
Milestones by phase: {milestones}

User Request: "{user_message}"

Identify the operation:
1. What type of edit? (add_phase, update_phase, delete_phase, add_milestone, update_milestone, delete_milestone, reorder_phases)
2. What is being modified? (phase name, milestone name)
3. What are the new values? (new name, description, position)

Handle variations like:
- "add testing phase after development" → add_phase
- "rename Design to Architecture" → update_phase
- "remove the research phase" → delete_phase
- "add a milestone for API design in the backend phase" → add_milestone
- "move deployment before testing" → reorder_phases

Respond with JSON:
{{
    "operation": "add_phase|update_phase|delete_phase|add_milestone|update_milestone|delete_milestone|reorder_phases",
    "target_phase": "phase name (if applicable)",
    "target_milestone": "milestone name (if applicable)",
    "parameters": {{
        "name": "new/updated name",
        "description": "description if provided",
        "position": "before X/after Y (for reorder/add)",
        "order": 0
    }},
    "confidence": 0.0-1.0,
    "ambiguities": ["List any unclear aspects"]
}}"""


def format_command_detection_prompt(
    user_message: str,
    project_name: str,
    phase_names: list,
    recent_commands: list,
    current_datetime: str,
) -> str:
    """Format the command detection prompt."""
    return CHAT_COMMAND_DETECTION_PROMPT.format(
        user_message=user_message,
        project_name=project_name or "Untitled Project",
        phase_names=", ".join(phase_names) if phase_names else "No phases yet",
        recent_commands=", ".join(recent_commands[-3:]) if recent_commands else "None",
        current_datetime=current_datetime,
    )


def format_command_preview_prompt(
    command_type: str,
    params: dict,
    project_name: str,
) -> str:
    """Format the command preview prompt."""
    import json
    return CHAT_COMMAND_PREVIEW_PROMPT.format(
        command_type=command_type,
        params=json.dumps(params, indent=2, default=str),
        project_name=project_name or "Untitled Project",
    )


def format_roadmap_edit_prompt(
    user_message: str,
    phases: list,
    milestones: dict,
) -> str:
    """Format the roadmap edit extraction prompt."""
    import json
    return ROADMAP_EDIT_EXTRACTION_PROMPT.format(
        user_message=user_message,
        phases=json.dumps(phases) if phases else "[]",
        milestones=json.dumps(milestones) if milestones else "{}",
    )
