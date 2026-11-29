import React, { useEffect, useRef } from 'react';
import MontfortContact from './MontfortContact';
import MontfortFooter from './MontfortFooter';
import Link from './Link';
import { projectsList } from '../data/projects';

const CF_CARD_COUNT = projectsList.length;

const MontfortSectionsDesktop = ({ onScrollToChapter }) => {
    const trackRef = useRef(null);
    const stageRef = useRef(null);
    const scrollPromptRef = useRef(null);
    const cfCardRefs = useRef([]);
    const cfDotRefs = useRef([]);
    const cfCounterRef = useRef(null);
    const cfNavRef = useRef(null);

    // 1-to-4 Split Animation Refs
    const capCard0Ref = useRef(null);
    const capCard1Ref = useRef(null);
    const capCard2Ref = useRef(null);
    const capCard3Ref = useRef(null);

    // Team Parallax Refs
    const teamCard0Ref = useRef(null);
    const teamCard1Ref = useRef(null);
    const teamCard2Ref = useRef(null);
    const teamCard3Ref = useRef(null);

    // Slide element refs for 60fps/120fps desktop transitions
    const slide0Ref = useRef(null);
    const slide1Ref = useRef(null);
    const slide2Ref = useRef(null);
    const slide3Ref = useRef(null);
    const slide4Ref = useRef(null);
    const slide5Ref = useRef(null);

    useEffect(() => {
        let ticking = false;
        let rafId = null;
        let cfTweenId = null;
        let lastScrollY = -1;

        const cfState = {
            currentFocus: 0,
            targetFocus: null,
            scrollOriginY: null,
            lastSpread: 1,
        };

            const applyCoverflow = (focusVal, fanSpread = 1, slide3VisibleOverride) => {
                cfState.currentFocus = focusVal;
                cfState.lastSpread = fanSpread;

                const isSlide3Visible =
                    slide3VisibleOverride !== undefined
                        ? slide3VisibleOverride
                        : slide3Ref.current?.classList.contains('is-slide-active') === true;

                const nearest = Math.max(0, Math.min(CF_CARD_COUNT - 1, Math.round(focusVal)));
                if (cfCounterRef.current) {
                    cfCounterRef.current.textContent = `${String(nearest + 1).padStart(2, '0')} / ${String(CF_CARD_COUNT).padStart(2, '0')}`;
                }

                projectsList.forEach((_, idx) => {
                    const card = cfCardRefs.current[idx];
                    const dot = cfDotRefs.current[idx];
                    const rawDist = idx - focusVal;
                    const absD = Math.abs(rawDist);
                    const sign = rawDist < 0 ? -1 : 1;

                    if (dot) {
                        dot.classList.toggle('is-active', idx === nearest);
                    }
                    if (!card) return;

                        if (!isSlide3Visible || absD > 2.6) {
                            card.style.opacity = isSlide3Visible ? '0' : '';
                            card.style.pointerEvents = 'none';
                            card.style.visibility = 'hidden';
                            return;
                        }

                        const spreadX = (absD <= 1 ? absD * 378 : 378 + (absD - 1) * 235) * fanSpread;
                        const x = sign * spreadX;
                        const y = absD * 8 + (1 - fanSpread) * 28;
                        const z = -Math.min(absD, 3) * 185;
                        const rotY = -Math.max(-46, Math.min(46, rawDist * 36 * fanSpread));
                        const scale = Math.max(0.66, 1 - absD * 0.15);
                        const opacity = Math.max(0, 1 - absD * 0.36);

                        card.classList.toggle('is-active', absD < 0.45);
                        card.style.opacity = opacity.toFixed(3);
                        card.style.visibility = opacity > 0.02 ? 'visible' : 'hidden';
                        card.style.pointerEvents = absD < 2.2 ? 'auto' : 'none';
                        card.style.zIndex = String(Math.round(50 - absD * 10));
                        card.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
                    });
            };

            const tweenCoverflowTo = (nextTarget) => {
                const clamped = Math.max(0, Math.min(CF_CARD_COUNT - 1, nextTarget));
                cfState.targetFocus = clamped;
                cfState.scrollOriginY = window.scrollY || window.pageYOffset || 0;
                if (cfTweenId) cancelAnimationFrame(cfTweenId);

                const step = () => {
                    if (cfState.targetFocus === null) return;
                    const diff = cfState.targetFocus - cfState.currentFocus;
                    if (Math.abs(diff) < 0.004) {
                        applyCoverflow(cfState.targetFocus, cfState.lastSpread);
                        return;
                    }
                    applyCoverflow(cfState.currentFocus + diff * 0.16, cfState.lastSpread);
                    cfTweenId = requestAnimationFrame(step);
                };
                cfTweenId = requestAnimationFrame(step);
            };

            cfNavRef.current = {
                goTo: (idx) => {
                    const wrapped = ((idx % CF_CARD_COUNT) + CF_CARD_COUNT) % CF_CARD_COUNT;
                    tweenCoverflowTo(wrapped);
                },
                step: (delta) => {
                    const base = cfState.targetFocus !== null ? Math.round(cfState.targetFocus) : Math.round(cfState.currentFocus);
                    const next = ((base + delta) % CF_CARD_COUNT + CF_CARD_COUNT) % CF_CARD_COUNT;
                    tweenCoverflowTo(next);
                },
                getNearest: () => Math.max(0, Math.min(CF_CARD_COUNT - 1, Math.round(cfState.currentFocus))),
            };

            const metrics = {
                windowHeight: window.innerHeight,
                trackTop: 0,
                trackHeight: 1,
                scrollDist: 1,
            };

            const measureMetrics = () => {
                metrics.windowHeight = window.innerHeight;

                if (trackRef.current) {
                    const rect = trackRef.current.getBoundingClientRect();
                    const scrollY = window.scrollY || window.pageYOffset || 0;
                    metrics.trackTop = rect.top + scrollY;
                    metrics.trackHeight = trackRef.current.offsetHeight;
                    metrics.scrollDist = Math.max(1, metrics.trackHeight - metrics.windowHeight);
                }
            };

            const slideVisState = new WeakMap();

            const applySlideStyles = (el, progress, enterStart, enterEnd, exitStart, exitEnd) => {
                if (!el) return false;

                let opacity = 0;
                let y = 32;
                let scale = 0.97;

                if (progress < enterStart) {
                    opacity = 0;
                    y = 32;
                    scale = 0.96;
                } else if (progress >= enterStart && progress < enterEnd) {
                    const t = (progress - enterStart) / (enterEnd - enterStart);
                    opacity = t;
                    y = 32 * (1 - t);
                    scale = 0.96 + 0.04 * t;
                } else if (progress >= enterEnd && progress <= exitStart) {
                    opacity = 1;
                    y = 0;
                    scale = 1;
                } else if (progress > exitStart && progress <= exitEnd) {
                    const t = (progress - exitStart) / (exitEnd - exitStart);
                    opacity = 1 - t;
                    y = -32 * t;
                    scale = 1 - 0.04 * t;
                } else {
                    opacity = 0;
                    y = -32;
                    scale = 0.96;
                }

                const isVisible = opacity > 0.01;
                const wasVisible = slideVisState.get(el);
                if (!isVisible && wasVisible === false) {
                    return false;
                }
                slideVisState.set(el, isVisible);

                el.style.opacity = opacity;
                el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
                el.style.pointerEvents = isVisible ? 'auto' : 'none';
                el.style.visibility = isVisible ? 'visible' : 'hidden';
                el.classList.toggle('is-slide-active', isVisible);
                el.style.willChange = isVisible ? 'transform, opacity' : 'auto';
                return isVisible;
            };

            let lastStageMode = '';
            let lastCapProgress = -1;
            let lastProjectProgress = -1;
            let lastSlide3Visible = false;
            let lastTeamProgress = -1;

            const updateScroll = (force = false) => {
                if (!trackRef.current) return;

                const scrollY = window.scrollY || window.pageYOffset || 0;
                if (!force && scrollY === lastScrollY) return;
                lastScrollY = scrollY;

                const { windowHeight, trackTop, trackHeight, scrollDist } = metrics;
                const rectTop = trackTop - scrollY;
                const rectBottom = rectTop + trackHeight;
                const p = Math.max(0, Math.min(1, -rectTop / scrollDist));

                if (stageRef.current) {
                    if (rectBottom < windowHeight) {
                        stageRef.current.style.transform = `translate3d(0, ${(rectBottom - windowHeight).toFixed(1)}px, 0)`;
                        stageRef.current.style.opacity = Math.max(0, Math.min(1, rectBottom / windowHeight)).toFixed(2);
                        lastStageMode = 'bottom';
                    } else if (rectTop > 0) {
                        stageRef.current.style.transform = `translate3d(0, ${rectTop.toFixed(1)}px, 0)`;
                        stageRef.current.style.opacity = '1';
                        lastStageMode = 'top';
                    } else if (lastStageMode !== 'pinned' || force) {
                        stageRef.current.style.transform = 'translate3d(0, 0, 0)';
                        stageRef.current.style.opacity = '1';
                        lastStageMode = 'pinned';
                    }
                }

                if (scrollPromptRef.current) {
                    scrollPromptRef.current.classList.toggle('faded', p > 0.07);
                }

                applySlideStyles(slide0Ref.current, p, 0.00, 0.00, 0.10, 0.15);
                applySlideStyles(slide1Ref.current, p, 0.15, 0.20, 0.28, 0.33);
                const slide2Visible = applySlideStyles(slide2Ref.current, p, 0.33, 0.38, 0.46, 0.51);
                const slide3Visible = applySlideStyles(slide3Ref.current, p, 0.51, 0.56, 0.72, 0.77);
                const slide4Visible = applySlideStyles(slide4Ref.current, p, 0.77, 0.82, 0.88, 0.93);
                applySlideStyles(slide5Ref.current, p, 0.93, 0.97, 1.00, 1.00);

                // Capabilities (Slide 2): 1-to-4 horizontal card split
                if (capCard0Ref.current && capCard1Ref.current && capCard2Ref.current && capCard3Ref.current) {
                    const startP = 0.34;
                    const endP = 0.45;
                    let splitProgress = 0;

                    if (p <= startP) splitProgress = 0;
                    else if (p >= endP) splitProgress = 1;
                    else splitProgress = (p - startP) / (endP - startP);

                    if (force || (slide2Visible && splitProgress !== lastCapProgress) || (lastCapProgress !== splitProgress && (splitProgress === 0 || splitProgress === 1))) {
                        lastCapProgress = splitProgress;
                        const easeOut = 1 - Math.pow(1 - splitProgress, 3);
                        capCard0Ref.current.style.transform = `translate3d(${(-369 * easeOut).toFixed(1)}px, ${(20 * easeOut).toFixed(1)}px, 0) rotate(${(-6 * easeOut).toFixed(2)}deg)`;
                        capCard1Ref.current.style.transform = `translate3d(${(-127 * easeOut).toFixed(1)}px, ${(5 * easeOut).toFixed(1)}px, 0) rotate(${(-2 * easeOut).toFixed(2)}deg)`;
                        capCard2Ref.current.style.transform = `translate3d(${(127 * easeOut).toFixed(1)}px, ${(5 * easeOut).toFixed(1)}px, 0) rotate(${(2 * easeOut).toFixed(2)}deg)`;
                        capCard3Ref.current.style.transform = `translate3d(${(369 * easeOut).toFixed(1)}px, ${(20 * easeOut).toFixed(1)}px, 0) rotate(${(6 * easeOut).toFixed(2)}deg)`;
                    }
                }

                // Projects (Slide 3): 3D Perspective Coverflow scroll + fan entrance
                if (slide3Ref.current) {
                    if (cfState.targetFocus !== null && cfState.scrollOriginY !== null && Math.abs(scrollY - cfState.scrollOriginY) > 8) {
                        cfState.targetFocus = null;
                        cfState.scrollOriginY = null;
                    }

                    const enterP = p <= 0.51 ? 0 : p >= 0.56 ? 1 : (p - 0.51) / 0.05;
                    const enterEase = 1 - Math.pow(1 - enterP, 3);
                    const fanSpread = 0.35 + 0.65 * enterEase;
                    const scrollP = p <= 0.55 ? 0 : p >= 0.72 ? 1 : (p - 0.55) / 0.17;
                    const combinedKey = enterEase + scrollP;
                    const slide3Toggled = slide3Visible !== lastSlide3Visible;
                    lastSlide3Visible = slide3Visible;

                    if (
                        cfState.targetFocus === null &&
                            (force || slide3Toggled || (slide3Visible && combinedKey !== lastProjectProgress) || (lastProjectProgress !== combinedKey && (scrollP === 0 || scrollP === 1 || enterP === 0 || enterP === 1)))
                    ) {
                        lastProjectProgress = combinedKey;
                        const focusVal = scrollP * (CF_CARD_COUNT - 1);
                        applyCoverflow(focusVal, fanSpread, slide3Visible);
                    } else if (cfState.targetFocus !== null && (slide3Toggled || Math.abs(fanSpread - cfState.lastSpread) > 0.005)) {
                        applyCoverflow(cfState.currentFocus, fanSpread, slide3Visible);
                    }
                }

                // Team (Slide 4): desktop parallax rise
                if (teamCard0Ref.current && teamCard1Ref.current && teamCard2Ref.current && teamCard3Ref.current) {
                    const startP = 0.76;
                    const endP = 0.86;
                    let teamProgress = 0;

                    if (p <= startP) teamProgress = 0;
                    else if (p >= endP) teamProgress = 1;
                    else teamProgress = (p - startP) / (endP - startP);

                    if (force || (slide4Visible && teamProgress !== lastTeamProgress) || (lastTeamProgress !== teamProgress && (teamProgress === 0 || teamProgress === 1))) {
                        lastTeamProgress = teamProgress;
                        const easeOut = 1 - Math.pow(1 - teamProgress, 3);
                        teamCard0Ref.current.style.transform = `translate3d(0, ${(300 * (1 - easeOut)).toFixed(1)}px, 0)`;
                        teamCard1Ref.current.style.transform = `translate3d(0, ${(100 * (1 - easeOut)).toFixed(1)}px, 0)`;
                        teamCard2Ref.current.style.transform = `translate3d(0, ${(-100 * (1 - easeOut)).toFixed(1)}px, 0)`;
                        teamCard3Ref.current.style.transform = `translate3d(0, ${(-300 * (1 - easeOut)).toFixed(1)}px, 0)`;
                    }
                }
            };

            const onScroll = () => {
                if (!ticking) {
                    ticking = true;
                    rafId = requestAnimationFrame(() => {
                        updateScroll(false);
                        ticking = false;
                    });
                }
            };

            const onResize = () => {
                measureMetrics();
                updateScroll(true);
            };

            let resizeObs = null;
            if (typeof ResizeObserver !== 'undefined') {
                resizeObs = new ResizeObserver(onResize);
                if (trackRef.current) resizeObs.observe(trackRef.current);
            }

            measureMetrics();
            updateScroll(true);

            window.addEventListener('scroll', onScroll, { passive: true });
            window.addEventListener('resize', onResize, { passive: true });

            return () => {
                window.removeEventListener('scroll', onScroll);
                window.removeEventListener('resize', onResize);
                if (rafId) cancelAnimationFrame(rafId);
                if (cfTweenId) cancelAnimationFrame(cfTweenId);
                resizeObs?.disconnect();
            };
        }, []);

    return (
        <main data-scene="Homepage" className="infracorp-homepage-main">
            <div className="topChapters" data-chapter="TopChapters" data-chapter-first="true"></div>

            {/* Pinned Scroll Track */}
            <div ref={trackRef} className="infracorp-scroll-track">
                <div id="Hero" className="infracorp-anchor" style={{ top: '0%' }} />
                <div id="WhoWeAre" className="infracorp-anchor" style={{ top: '18%' }} />
                <div id="WhatWeDo" className="infracorp-anchor" style={{ top: '34%' }} />
                <div id="GlobalConnectivity" className="infracorp-anchor" style={{ top: '50%' }} />
                <div id="Sustainability" className="infracorp-anchor" style={{ top: '66%' }} />
                <div id="form" className="infracorp-anchor" style={{ top: '82%' }} />

                {/* 100vh Sticky Viewport Stage */}
                <div ref={stageRef} className="infracorp-sticky-stage">
                    <div
                        ref={scrollPromptRef}
                        className="ic-scroll-prompt"
                        onClick={() => onScrollToChapter?.('WhoWeAre')}
                        title="Scroll to explore"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <polyline points="19 12 12 19 5 12"></polyline>
                        </svg>
                    </div>

                    {/* SLIDE 0: HERO */}
                        <div ref={slide0Ref} className="infracorp-stage-slide slide-hero is-slide-active">
                            <div className="slide-content-wrap hero-slide-wrap">
                                <div className="hero-colossal-display-static">
                                    <h1 className="colossal-title">QUINZEX</h1>
                                </div>
                                <p className="ic-hero-subtitle">
                                    Where Distributed Systems Meet Applied Intelligence.
                                </p>
                                <button
                                    className="ic-btn"
                                    onClick={() => onScrollToChapter?.('WhoWeAre')}
                                >
                                    <span>EXPLORE WORK</span>
                                    <span className="ic-btn-arrow" aria-hidden="true">
                                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                                            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* SLIDE 1: WHO WE ARE */}
                        <div ref={slide1Ref} className="infracorp-stage-slide slide-whoweare">
                            <div className="slide-content-wrap">
                                <h2 className="ic-title">
                                    WE BUILD RELIABLE SOFTWARE PLATFORMS FOR GROWING TECHNOLOGY COMPANIES.
                                </h2>
                                <p className="ic-desc">
                                    We partner with engineering and product leaders to architect, build, and scale web platforms, cloud infrastructure, and machine learning systems.
                                </p>
                                <button
                                    className="ic-btn"
                                    onClick={() => onScrollToChapter?.('WhatWeDo')}
                                >
                                    <span>CAPABILITIES</span>
                                    <span className="ic-btn-arrow" aria-hidden="true">
                                        <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                                            <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                </button>
                            </div>
                        </div>

                        {/* SLIDE 2: FOUR CAPABILITIES */}
                        <div ref={slide2Ref} className="infracorp-stage-slide slide-whatwedo">
                            <div className="slide-content-wrap">
                                <h2 className="ic-title">
                                    OUR CORE CAPABILITIES.
                                </h2>
                                <p className="ic-desc" style={{ maxWidth: '640px' }}>
                                    End-to-end engineering services to design, build, and scale production software.
                                </p>

                                <div className="ic-split-card-wrap">
                                    <div className="ic-split-card" ref={capCard0Ref}>
                                        <div>
                                            <div className="ic-split-card-num">01</div>
                                            <h3 className="ic-split-card-title">MACHINE LEARNING &amp; DATA</h3>
                                            <p className="ic-split-card-desc">Production machine learning pipelines, predictive analytics, and automated data workflows built for enterprise reliability.</p>
                                        </div>
                                        <div className="ic-split-card-arrow">&rarr;</div>
                                    </div>

                                    <div className="ic-split-card" ref={capCard1Ref}>
                                        <div>
                                            <div className="ic-split-card-num">02</div>
                                            <h3 className="ic-split-card-title">WEB DEVELOPMENT &amp; 3D</h3>
                                            <p className="ic-split-card-desc">Responsive React and WebGL applications built with clean interfaces, smooth interactions, and fast load times.</p>
                                        </div>
                                        <div className="ic-split-card-arrow">&rarr;</div>
                                    </div>

                                    <div className="ic-split-card" ref={capCard2Ref}>
                                        <div>
                                            <div className="ic-split-card-num">03</div>
                                            <h3 className="ic-split-card-title">PRODUCT STRATEGY &amp; DESIGN</h3>
                                            <p className="ic-split-card-desc">Clear visual identities, structured design systems, and product positioning tailored to your market.</p>
                                        </div>
                                        <div className="ic-split-card-arrow">&rarr;</div>
                                    </div>

                                    <div className="ic-split-card" ref={capCard3Ref}>
                                        <div>
                                            <div className="ic-split-card-num">04</div>
                                            <h3 className="ic-split-card-title">UI/UX &amp; INTERACTION DESIGN</h3>
                                            <p className="ic-split-card-desc">User-centered interface design backed by wireframing, usability testing, and refined motion.</p>
                                        </div>
                                        <div className="ic-split-card-arrow">&rarr;</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SLIDE 3: SELECTED WORK */}
                        <div ref={slide3Ref} className="infracorp-stage-slide slide-work">
                            <div className="slide-content-wrap">
                                <div className="ic-work-header-wrap">
                                    <h2 className="ic-title ic-title-work">
                                        SELECTED WORK &amp; CLIENT CASE STUDIES.
                                    </h2>
                                    <p className="ic-desc ic-desc-work">
                                        Production web platforms, data pipelines, and cloud systems delivered for our clients.
                                    </p>
                                </div>
                                <div className="ic-coverflow-stage">
                                    {projectsList.map((proj, idx) => (
                                        <Link
                                            key={proj.id}
                                            to={`/project/${proj.id}`}
                                            className={`ic-cf-card${idx === 0 ? ' is-active' : ''}`}
                                            ref={(el) => {
                                                cfCardRefs.current[idx] = el;
                                            }}
                                            onClick={(e) => {
                                                const activeIdx = cfNavRef.current?.getNearest() ?? 0;
                                                if (idx !== activeIdx) {
                                                    e.preventDefault();
                                                    cfNavRef.current?.goTo(idx);
                                                }
                                            }}
                                        >
                                            <div className="ic-cf-inner">
                                                <div className="ic-cf-aura" />

                                                <div className="ic-cf-head">
                                                    <span className="ic-cf-cat">
                                                        {proj.numId} &bull; {proj.category}
                                                    </span>
                                                    <span className="ic-cf-year">{proj.year}</span>
                                                </div>

                                                <div className="ic-cf-body">
                                                    <h3 className="ic-cf-title">{proj.title}</h3>
                                                    <p className="ic-cf-tagline">{proj.tagline}</p>
                                                </div>

                                                <div className="ic-cf-metrics">
                                                    {proj.results.metrics.map((val, mIdx) => (
                                                        <div key={mIdx} className="ic-cf-metric-cell">
                                                            <span className="ic-cf-metric-val">{val}</span>
                                                            <span className="ic-cf-metric-lbl">{proj.results.labels[mIdx]}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="ic-cf-foot">
                                                    <span className="ic-cf-tech">
                                                        {proj.tech.slice(0, 3).join(' • ')}
                                                    </span>
                                                    <span className="ic-cf-cta">
                                                        Overview <span aria-hidden="true">&rarr;</span>
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>

                                <div className="ic-cf-controls">
                                    <button
                                        type="button"
                                        className="ic-cf-nav-btn"
                                        aria-label="Previous project"
                                        onClick={() => cfNavRef.current?.step(-1)}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="15 18 9 12 15 6" />
                                        </svg>
                                    </button>

                                    <div className="ic-cf-dots">
                                        {projectsList.map((proj, idx) => (
                                            <button
                                                key={proj.id}
                                                type="button"
                                                className={`ic-cf-dot${idx === 0 ? ' is-active' : ''}`}
                                                aria-label={`View ${proj.title}`}
                                                ref={(el) => {
                                                    cfDotRefs.current[idx] = el;
                                                }}
                                                onClick={() => cfNavRef.current?.goTo(idx)}
                                            />
                                        ))}
                                    </div>

                                    <span className="ic-cf-counter" ref={cfCounterRef}>
                                        01 / {String(CF_CARD_COUNT).padStart(2, '0')}
                                    </span>

                                    <button
                                        type="button"
                                        className="ic-cf-nav-btn"
                                        aria-label="Next project"
                                        onClick={() => cfNavRef.current?.step(1)}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* SLIDE 4: OUR TEAM */}
                        <div ref={slide4Ref} className="infracorp-stage-slide slide-collective">
                            <div className="slide-content-wrap">
                                <h2 className="ic-title">
                                    THE CORE TEAM BEHIND QUINZEX.
                                </h2>
                                <p className="ic-desc" style={{ maxWidth: '640px' }}>
                                    Principal engineers specializing in full-stack architecture, machine learning systems, distributed backends, and cloud infrastructure.
                                </p>

                                <div className="ic-team-parallax-wrap">
                                    <Link to="/member/chaitanya-kumar" className="ic-team-parallax-card" ref={teamCard0Ref}>
                                        <div className="ic-team-card-top">
                                            <div className="ic-team-monogram">C</div>
                                            <span className="ic-team-arrow">&rarr;</span>
                                        </div>
                                        <div className="ic-team-content">
                                            <h3 className="ic-team-name">CHAITANYA KUMAR</h3>
                                            <div className="ic-team-role">Full Stack Developer</div>
                                            <p className="ic-team-desc">
                                                Specializing in MERN Stack, Next.js, and bespoke UI architecture. Transforming design systems into scalable, high-performance web applications.
                                            </p>
                                        </div>
                                        <div className="ic-team-action">
                                            <span className="ic-team-view-profile">Full Profile &rarr;</span>
                                        </div>
                                    </Link>

                                    <Link to="/member/sri-sai-praveen" className="ic-team-parallax-card" ref={teamCard1Ref}>
                                        <div className="ic-team-card-top">
                                            <div className="ic-team-monogram">K</div>
                                            <span className="ic-team-arrow">&rarr;</span>
                                        </div>
                                        <div className="ic-team-content">
                                            <h3 className="ic-team-name">KATTA SRI SAI PRAVEEN</h3>
                                            <div className="ic-team-role">Backend, ML &amp; Data Engineer</div>
                                            <p className="ic-team-desc">
                                                Python, Django/Flask microservices, machine learning, and computer vision engineer building resilient APIs and enterprise data pipelines.
                                            </p>
                                        </div>
                                        <div className="ic-team-action">
                                            <span className="ic-team-view-profile">Full Profile &rarr;</span>
                                        </div>
                                    </Link>

                                    <Link to="/member/akhil-malisetty" className="ic-team-parallax-card" ref={teamCard2Ref}>
                                        <div className="ic-team-card-top">
                                            <div className="ic-team-monogram">A</div>
                                            <span className="ic-team-arrow">&rarr;</span>
                                        </div>
                                        <div className="ic-team-content">
                                            <h3 className="ic-team-name">AKHIL MALISETTY</h3>
                                            <div className="ic-team-role">Backend Engineer</div>
                                            <p className="ic-team-desc">
                                                Java, Spring Boot/Cloud/Security, Hibernate, Microservices, Apache Kafka, Redis, WebSockets, and payment gateway engineer.
                                            </p>
                                        </div>
                                        <div className="ic-team-action">
                                            <span className="ic-team-view-profile">Full Profile &rarr;</span>
                                        </div>
                                    </Link>

                                    <Link to="/member/siva-chandrasekhar" className="ic-team-parallax-card" ref={teamCard3Ref}>
                                        <div className="ic-team-card-top">
                                            <div className="ic-team-monogram">S</div>
                                            <span className="ic-team-arrow">&rarr;</span>
                                        </div>
                                        <div className="ic-team-content">
                                            <h3 className="ic-team-name">SIVA CHANDRASEKHAR JAVVADI</h3>
                                            <div className="ic-team-role">Cloud &amp; DevOps Engineer</div>
                                            <p className="ic-team-desc">
                                                Linux, AWS, Kubernetes, Docker, Terraform, and Jenkins engineer automating CI/CD, security scanning, and Prometheus + Grafana observability.
                                            </p>
                                        </div>
                                        <div className="ic-team-action">
                                            <span className="ic-team-view-profile">Full Profile &rarr;</span>
                                        </div>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* SLIDE 5: DIRECT INQUIRY & CONTACT FORM */}
                        <div ref={slide5Ref} className="infracorp-stage-slide slide-contact">
                            <div className="slide-content-wrap">
                                <MontfortContact />
                            </div>
                        </div>
                    </div>
                </div>

                <MontfortFooter onScrollToChapter={onScrollToChapter} />
        </main>
    );
};

export default MontfortSectionsDesktop;
