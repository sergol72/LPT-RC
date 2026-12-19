/**
 * Language Personality Theory Research Collaborative (LPT-RC)
 * Static Vanilla JavaScript for GitHub Pages
 * Zero external dependencies. Accessible and progressive.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle (kept in sync with @media (max-width: 1120px) in styles.css)
  const toggleBtn = document.querySelector('.mobile-menu-toggle');
  const primaryNav = document.querySelector('.primary-nav');
  const mobileMediaQuery = window.matchMedia('(max-width: 1120px)');

  if (toggleBtn && primaryNav) {
    function closeMobileMenu() {
      primaryNav.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!isExpanded));
      primaryNav.classList.toggle('is-open');
    });

    // Close mobile nav when clicking a link
    primaryNav.querySelectorAll('.nav-link, .header-cta-btn').forEach(link => {
      link.addEventListener('click', () => {
        if (mobileMediaQuery.matches || window.getComputedStyle(toggleBtn).display !== 'none') {
          closeMobileMenu();
        }
      });
    });

    // Close mobile nav with Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMobileMenu();
        toggleBtn.focus();
      }
    });

    // Reset menu state when returning to desktop width
    const handleBreakpointChange = (e) => {
      if (!e.matches) {
        closeMobileMenu();
      }
    };
    if (typeof mobileMediaQuery.addEventListener === 'function') {
      mobileMediaQuery.addEventListener('change', handleBreakpointChange);
    } else if (typeof mobileMediaQuery.addListener === 'function') {
      mobileMediaQuery.addListener(handleBreakpointChange);
    }
  }

  // Placeholder Handling according to Specification Section 10:
  // 1. Email Placeholder Check (REPLACE_WITH_CONTACT_EMAIL)
  const emailButtons = document.querySelectorAll('a[href*="REPLACE_WITH_CONTACT_EMAIL"]');
  emailButtons.forEach(btn => {
    // Show neutral disabled state and notice
    btn.classList.add('btn-disabled');
    btn.setAttribute('aria-disabled', 'true');
    btn.removeAttribute('href');
    btn.textContent = 'Contact details forthcoming';
    btn.title = 'Institutional contact details will be activated upon publication of the partner channel.';
  });

  // 2. ORCID Placeholder Check (REPLACE_WITH_ORCID_URL)
  const orcidLinks = document.querySelectorAll('a[href*="REPLACE_WITH_ORCID_URL"], [data-orcid-placeholder]');
  orcidLinks.forEach(elem => {
    // Hide element entirely if placeholder is unreplaced
    elem.style.display = 'none';
  });

  // 3. Concept Note PDF Availability Check
  // Never disable a valid relative download on file:// previews, failed network probes,
  // or servers that do not support HEAD (e.g. HTTP 405/501). Only disable on explicit 404/410.
  const isHttpOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const conceptNoteLinks = document.querySelectorAll('a[href*="LPT_RC_University_Concept_Note_v0.3.pdf"], a[href*="Concept_Note"]');
  if (isHttpOrigin && typeof window.fetch === 'function') {
    conceptNoteLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (!href) return;
      fetch(href, { method: 'HEAD' })
        .then(response => {
          if (response.status === 404 || response.status === 410) {
            disableConceptNoteLink(link);
          }
        })
        .catch(() => {
          // Leave valid relative download link active if the probe fails
        });
    });
  }

  function disableConceptNoteLink(link) {
    link.classList.add('btn-disabled');
    link.setAttribute('aria-disabled', 'true');
    link.title = 'University Concept Note v0.3 file will be available in assets/ directory upon repository setup.';
  }

  // 4. Authentic Personality Cube Display Modes, Edge Highlighting & Click-to-Copy
  const cubeDiagram = document.getElementById('cube-diagram');
  if (cubeDiagram) {
    const feedbackText = cubeDiagram.querySelector('.cube-feedback-text');
    const vertices = cubeDiagram.querySelectorAll('.cube-vertex');
    const quickButtons = cubeDiagram.querySelectorAll('.cube-quick-copy-btn');
    const modeButtons = cubeDiagram.querySelectorAll('.cube-mode-btn');
    const edges = cubeDiagram.querySelectorAll('.cube-edge');
    let currentMode = 'both';

    // Update display mode
    function setDisplayMode(mode) {
      currentMode = mode;
      modeButtons.forEach(btn => {
        btn.classList.toggle('is-active', btn.getAttribute('data-mode') === mode);
      });

      vertices.forEach(v => {
        const locus = v.getAttribute('data-locus');
        const vector = v.getAttribute('data-vector');
        const textEl = v.querySelector('text');
        const textX = textEl ? textEl.getAttribute('x') : null;
        const nameSpan = v.querySelector('.vertex-name');
        const vectorSpan = v.querySelector('.vertex-vector');

        if (mode === 'names') {
          if (nameSpan) {
            nameSpan.style.display = 'inline';
            nameSpan.textContent = locus;
          }
          if (vectorSpan) vectorSpan.style.display = 'none';
        } else if (mode === 'vectors') {
          if (nameSpan) nameSpan.style.display = 'none';
          if (vectorSpan) {
            vectorSpan.style.display = 'inline';
            vectorSpan.textContent = vector;
            vectorSpan.setAttribute('fill', '#112238');
            vectorSpan.setAttribute('font-size', '13');
            if (textX !== null) vectorSpan.setAttribute('x', textX);
            vectorSpan.setAttribute('dx', '0');
            vectorSpan.setAttribute('dy', '0');
          }
        } else {
          // Both
          if (nameSpan) {
            nameSpan.style.display = 'inline';
            nameSpan.textContent = locus;
          }
          if (vectorSpan) {
            vectorSpan.style.display = 'inline';
            vectorSpan.textContent = vector;
            vectorSpan.setAttribute('fill', '#64748b');
            vectorSpan.setAttribute('font-size', '11.5');
            if (textX !== null) vectorSpan.setAttribute('x', textX);
            vectorSpan.setAttribute('dx', '0');
            vectorSpan.setAttribute('dy', '16');
          }
        }
      });
    }

    modeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        if (mode) setDisplayMode(mode);
      });
    });

    function showCopiedFeedback(textToCopy, vertexId) {
      if (feedbackText) {
        feedbackText.innerHTML = `✓ Copied <strong>${textToCopy}</strong> to clipboard`;
        feedbackText.style.color = '#047857';
      }
      // Highlight quick button if present
      quickButtons.forEach(btn => {
        if (btn.getAttribute('data-id') === vertexId) {
          btn.classList.add('is-copied');
          const original = btn.textContent;
          btn.textContent = `✓ ${textToCopy}`;
          setTimeout(() => {
            btn.classList.remove('is-copied');
            btn.textContent = original;
          }, 2000);
        }
      });
      // Flash vertex label
      const targetVertex = document.getElementById(`static-${vertexId}`);
      if (targetVertex) {
        const nameElem = targetVertex.querySelector('.vertex-name');
        if (nameElem) {
          const original = nameElem.textContent;
          nameElem.textContent = `✓ ${original}`;
          nameElem.setAttribute('fill', '#047857');
          setTimeout(() => {
            nameElem.textContent = original;
            nameElem.setAttribute('fill', '#112238');
          }, 2000);
        }
      }
      setTimeout(() => {
        if (feedbackText) {
          feedbackText.textContent = 'Hover vertices to inspect axes · Click any vertex to copy';
          feedbackText.style.color = 'var(--color-text-light)';
        }
      }, 2500);
    }

    function copyString(text, vertexId) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showCopiedFeedback(text, vertexId);
        }).catch(() => {
          showCopiedFeedback(text, vertexId);
        });
      } else {
        showCopiedFeedback(text, vertexId);
      }
    }

    vertices.forEach(v => {
      const locus = v.getAttribute('data-locus');
      const vector = v.getAttribute('data-vector');
      const desc = v.getAttribute('data-desc');
      const vId = v.getAttribute('data-id');

      v.addEventListener('mouseenter', () => {
        v.classList.add('is-hovered');
        // Highlight incident edges
        edges.forEach(edge => {
          const edgeTargets = edge.getAttribute('data-edge') || '';
          if (edgeTargets.includes(vId)) {
            edge.setAttribute('stroke', '#206266');
            edge.setAttribute('stroke-width', '3.8');
          }
        });

        if (feedbackText) {
          feedbackText.innerHTML = `<strong>${locus}</strong> ${vector} — ${desc}`;
          feedbackText.style.color = 'var(--color-teal)';
        }
      });

      v.addEventListener('mouseleave', () => {
        v.classList.remove('is-hovered');
        // Reset edges
        edges.forEach(edge => {
          edge.setAttribute('stroke', '#112238');
          const isDashed = edge.getAttribute('stroke-dasharray');
          edge.setAttribute('stroke-width', isDashed ? '2.5' : '2.6');
        });

        if (feedbackText && !feedbackText.textContent.includes('Copied')) {
          feedbackText.textContent = 'Hover vertices to inspect axes · Click any vertex to copy';
          feedbackText.style.color = 'var(--color-text-light)';
        }
      });

      const getCopyText = () => {
        if (currentMode === 'names') return locus;
        if (currentMode === 'vectors') return vector;
        return `${locus} ${vector}`;
      };

      v.addEventListener('click', () => {
        copyString(getCopyText(), vId);
      });

      v.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          copyString(getCopyText(), vId);
        }
      });
    });

    quickButtons.forEach(btn => {
      const locus = btn.getAttribute('data-locus') || '';
      const vector = btn.getAttribute('data-vector') || '';
      const vId = btn.getAttribute('data-id');

      btn.addEventListener('click', () => {
        copyString(`${locus} ${vector}`, vId);
      });
    });
  }

  // Flagship Pilot 12-Month Visual Progress Indicator
  const pilotCard = document.getElementById('pilot-progress-indicator');
  if (pilotCard) {
    const rulerButtons = pilotCard.querySelectorAll('.pilot-ruler-btn');
    const trackButtons = pilotCard.querySelectorAll('.pilot-track-btn');
    const timelinePhases = document.querySelectorAll('.timeline-phase');
    const inspector = document.getElementById('pilot-inspector-content');

    const phaseData = {
      1: {
        tag: 'PHASE 1 · MONTHS 1–3 (Q1)',
        objective: 'Objective: Empirical specification & comparator models',
        desc: 'Converts theoretical manuscript into a claim–assumption–test–failure register. Selects target manifestations, coordinates, relations, and prespecified competitor models.',
        deliverables: ['Empirical Specification v1.0', 'Comparator matrix'],
        gate: 'Gate 1 (Month 3)',
        gateCondition: 'Every target claim has independent operationalisation & auxiliary assumptions.',
        cardId: 'phase-1',
        isPhase4: false
      },
      2: {
        tag: 'PHASE 2 · MONTHS 4–6 (Q2)',
        objective: 'Objective: Bilingual Russian–English operationalisation',
        desc: 'Develops matched Russian–English stimuli and independent indicators. Conducts multidisciplinary review, blinded classification, and material refinement.',
        deliverables: ['Bilingual stimulus bank', 'Coding materials', 'Material-validity record'],
        gate: 'Gate 2 (Month 6)',
        gateCondition: 'Blinded classification meets validity thresholds in RU & EN.',
        cardId: 'phase-2',
        isPhase4: false
      },
      3: {
        tag: 'PHASE 3 · MONTHS 7–10 (Q3–Q4)',
        objective: 'Objective: Preregistered core feasibility study',
        desc: 'Conducts cognitive interviews and a small preregistered feasibility study under the university’s ethics and data-governance pathway.',
        deliverables: ['Core pilot report', 'Documented revision log'],
        gate: 'Gate 3 (Month 10)',
        gateCondition: 'Clean execution, coding reliability, and initial discriminability documented.',
        cardId: 'phase-3',
        isPhase4: false
      },
      4: {
        tag: 'PHASE 4 · MONTHS 11–12 (Q4)',
        objective: 'Objective: Dependency-aware decision & Year 1 stop rule',
        desc: 'Applies prespecified decision criteria. Prepares a confirmatory protocol, joint manuscript, and external funding case for the next justified generativity level.',
        deliverables: ['Confirmatory protocol', 'Manuscript plan', 'Funding proposal'],
        gate: 'Year 1 Decision Gate (Month 12)',
        gateCondition: 'Year 1 stop rule enforced: if distinctiveness fails, stop or revise locally without progressing.',
        cardId: 'phase-4',
        isPhase4: true
      }
    };

    function setActivePhase(phaseId, scrollToCard = false) {
      const data = phaseData[phaseId];
      if (!data) return;

      // Update track buttons
      trackButtons.forEach(btn => {
        const pId = parseInt(btn.getAttribute('data-phase'), 10);
        const isMatch = pId === phaseId;
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        btn.classList.toggle('is-active', isMatch && !data.isPhase4);
        btn.classList.toggle('is-active-phase4', isMatch && data.isPhase4);
      });

      // Update ruler buttons
      rulerButtons.forEach(btn => {
        const m = parseInt(btn.getAttribute('data-month'), 10);
        const pForM = m <= 3 ? 1 : m <= 6 ? 2 : m <= 10 ? 3 : 4;
        const isMatch = pForM === phaseId;
        btn.classList.toggle('is-active', isMatch && !data.isPhase4);
        btn.classList.toggle('is-active-phase4', isMatch && data.isPhase4);
      });

      // Update timeline items
      timelinePhases.forEach(tp => {
        const tpId = tp.id;
        const isMatch = tpId === data.cardId;
        tp.classList.toggle('is-active', isMatch);
      });

      // Update dynamic inspector
      if (inspector) {
        const badgeColor = data.isPhase4 ? 'color: #78350f; background-color: #fef3c7; border: 1px solid #fde68a;' : 'color: var(--color-teal); background-color: var(--color-teal-light);';
        const deliverablesHtml = data.deliverables.map(d => `<span style="display:inline-block; padding:0.15rem 0.4rem; background:#fff; border:1px solid var(--color-border); border-radius:4px; font-family:var(--font-mono); font-size:0.6875rem;">${d}</span>`).join(' ');

        inspector.innerHTML = `
          <div style="flex: 1; max-width: 820px;">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-bottom: 0.35rem;">
              <span style="font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 4px; ${badgeColor}">
                ${data.tag}
              </span>
              <span style="font-size: 0.75rem; font-weight: 600; color: var(--color-text-muted);">
                ${data.objective}
              </span>
            </div>
            <p style="font-size: 0.875rem; color: var(--color-navy); margin-bottom: 0.5rem; font-weight: 500;">
              ${data.desc}
            </p>
            <div style="font-size: 0.75rem; color: var(--color-text-muted); display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem;">
              <strong style="color: var(--color-navy);">Deliverables:</strong>
              ${deliverablesHtml}
              <span style="color: #cbd5e1; margin: 0 0.25rem;">|</span>
              <strong style="color: ${data.isPhase4 ? '#92400e' : 'var(--color-navy)'};">${data.gate}:</strong>
              <span>${data.gateCondition}</span>
            </div>
          </div>
          <button type="button" class="pilot-jump-btn" id="pilot-inspector-jump-btn" aria-label="Inspect ${data.tag} details">
            <span>Inspect Details</span>
            <span aria-hidden="true">↓</span>
          </button>
        `;

        const jumpBtn = document.getElementById('pilot-inspector-jump-btn');
        if (jumpBtn) {
          jumpBtn.addEventListener('click', () => {
            scrollToPhaseCard(data.cardId);
          });
        }
      }

      if (scrollToCard) {
        scrollToPhaseCard(data.cardId);
      }
    }

    function scrollToPhaseCard(cardId) {
      const target = document.getElementById(cardId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.add('highlight-flash');
        setTimeout(() => {
          target.classList.remove('highlight-flash');
        }, 2000);
      }
    }

    // Attach listeners
    trackButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const pId = parseInt(btn.getAttribute('data-phase'), 10);
        setActivePhase(pId);
      });
    });

    rulerButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const m = parseInt(btn.getAttribute('data-month'), 10);
        const pForM = m <= 3 ? 1 : m <= 6 ? 2 : m <= 10 ? 3 : 4;
        setActivePhase(pForM);
      });
    });

    timelinePhases.forEach(tp => {
      tp.addEventListener('click', () => {
        if (tp.id === 'phase-1') setActivePhase(1);
        else if (tp.id === 'phase-2') setActivePhase(2);
        else if (tp.id === 'phase-3') setActivePhase(3);
        else if (tp.id === 'phase-4') setActivePhase(4);
      });
    });

    // Initialize with Phase 1
    setActivePhase(1);
  }

  // 5. Research Projects Directory Filter & Deep-Link Hash Handling (projects.html)
  const filterBar = document.getElementById('project-filter-bar');
  const projectGroups = document.querySelectorAll('.project-group');
  const projectEntries = document.querySelectorAll('.project-entry');

  if (filterBar && projectGroups.length > 0 && projectEntries.length > 0) {
    const filterButtons = filterBar.querySelectorAll('.filter-btn');
    const filterCount = document.getElementById('project-filter-count');
    const totalProjects = projectEntries.length;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeFilter = 'all';

    // Reveal progressive filter controls now that JavaScript is active
    filterBar.hidden = false;

    const filterLabels = {
      all: 'All projects',
      pilot: 'Pilot',
      exploratory: 'Exploratory',
      future: 'Future'
    };

    function clearTargetedHighlight() {
      projectEntries.forEach(entry => entry.classList.remove('is-targeted'));
    }

    function applyFilter(filterKey, options = {}) {
      const { clearStaleHash = true } = options;
      activeFilter = filterKey;

      filterButtons.forEach(btn => {
        const isSelected = btn.getAttribute('data-filter') === filterKey;
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });

      let visibleCount = 0;
      projectGroups.forEach(group => {
        const groupKey = group.getAttribute('data-group');
        const showGroup = filterKey === 'all' || groupKey === filterKey;
        group.hidden = !showGroup;
        if (showGroup) {
          visibleCount += group.querySelectorAll('.project-entry').length;
        }
      });

      if (filterCount) {
        const suffix = filterKey === 'all' ? '' : ` (${filterLabels[filterKey] || filterKey})`;
        const noun = visibleCount === 1 ? 'project' : 'projects';
        filterCount.textContent = `Showing ${visibleCount} of ${totalProjects} ${noun}${suffix}`;
      }

      // If a filter hides the currently targeted #lpt-NN project, clear that stale hash
      // without creating an unnecessary browser history entry.
      if (clearStaleHash && /^#lpt-\d{2}$/i.test(window.location.hash)) {
        const currentId = window.location.hash.slice(1).toLowerCase();
        const targetEntry = document.getElementById(currentId);
        const parentGroup = targetEntry ? targetEntry.closest('.project-group') : null;
        if (parentGroup && parentGroup.hidden) {
          clearTargetedHighlight();
          if (window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }
      }
    }

    function revealAndOpenProjectByHash(hash, isInitialLoad = false) {
      if (!hash || !/^#lpt-\d{2}$/i.test(hash)) {
        clearTargetedHighlight();
        return;
      }

      const targetId = hash.slice(1).toLowerCase();
      const targetEntry = document.getElementById(targetId);
      if (!targetEntry) return;

      const parentGroup = targetEntry.closest('.project-group');
      if (parentGroup && parentGroup.hidden) {
        applyFilter('all', { clearStaleHash: false });
      }

      const details = targetEntry.querySelector('details.project-details');
      if (details) {
        details.open = true;
      }

      clearTargetedHighlight();
      targetEntry.classList.add('is-targeted');

      const behavior = isInitialLoad || reducedMotionQuery.matches ? 'auto' : 'smooth';
      window.requestAnimationFrame(() => {
        targetEntry.scrollIntoView({ behavior, block: 'start' });
      });
    }

    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filterKey = btn.getAttribute('data-filter') || 'all';
        applyFilter(filterKey, { clearStaleHash: true });
      });
    });

    // Support clicking an in-page link to a project whose hash is already active
    document.querySelectorAll('a[href^="#lpt-"]').forEach(link => {
      link.addEventListener('click', () => {
        const href = link.getAttribute('href');
        if (href && href.toLowerCase() === window.location.hash.toLowerCase()) {
          revealAndOpenProjectByHash(href, false);
        }
      });
    });

    window.addEventListener('hashchange', () => {
      revealAndOpenProjectByHash(window.location.hash, false);
    });

    // Initialize with all ten projects visible, then apply any initial project hash
    applyFilter(activeFilter, { clearStaleHash: false });
    if (window.location.hash) {
      revealAndOpenProjectByHash(window.location.hash, true);
    }
  }
});
