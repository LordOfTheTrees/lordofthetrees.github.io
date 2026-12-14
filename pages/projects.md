---
layout: page
title: Projects
permalink: /pages/projects/
description: "Projects by Andrew Erbs, including OctagonELO, a quarterback evaluation framework, and Combat Cognition, plus downloadable reports and white papers."
last_modified_at: 2026-12-14
redirect_from:
  - /TreePage/pages/projects/
---

## My Projects

Below is a selection of personal and academic projects I've worked on.

<div class="projects-container">
  {% for project in site.data.projects %}
    <div class="project-card">
      <div class="project-card-header">
        <h2>{{ project.title }}</h2>
        {% if project.in_progress %}
        <span class="project-status" title="Active development" aria-label="This project is in progress">In progress</span>
        {% endif %}
      </div>
      <p class="project-description">{{ project.description }}</p>
      
      {% if project.technologies %}
      <div class="project-technologies">
        <h3>Technologies Used:</h3>
        <ul>
          {% for tech in project.technologies %}
            <li>{{ tech }}</li>
          {% endfor %}
        </ul>
      </div>
      {% endif %}
      
      <div class="project-links">
        {% if project.github_url %}
          <a href="{{ project.github_url }}" class="button" target="_blank" rel="noopener">View on GitHub</a>
        {% endif %}
        
        {% if project.live_url and project.live_url != "" %}
          <a href="{{ project.live_url }}" class="button" target="_blank" rel="noopener">View Live</a>
        {% endif %}
      </div>
    </div>
  {% endfor %}
</div>

## Selected writing

Posts that go deeper on the projects above:

- [Quantifying QB Success: A 25-Year Analysis of First-Round Performance, Part 1]({{ '/posts/quantifying_QB_success_Pt_1/' | relative_url }})
- [Quantifying QB Success: Temporal Weighting Patterns in Contract Decisions, Part 2]({{ '/posts/quantifying_QB_success_PT_2/' | relative_url }})
- [Quantifying QB Success: Archetypal Trajectories and Current Pending Decisions (Part 3)]({{ '/posts/quantifying_QB_success_Pt_3/' | relative_url }})
- [Combat Cognition Beta: Train the Space Between Classes]({{ '/posts/combat-cognition-beta-announcement/' | relative_url }})

## Documents

Below are documents related to my work:

<div class="documents-container">
  {% for document in site.data.documents %}
    <div class="document-card">
      <h2>{{ document.title }}</h2>
      <p class="document-description">{{ document.description }}</p>
      <a href="{{ document.file_url | relative_url }}" class="button" target="_blank" rel="noopener">Download</a>
    </div>
  {% endfor %}
</div>