-- Migration 003: Seed Day 1 to Day 10 Email Templates
-- Formatted with responsive, high-converting HTML styling using brand red (#E31B23) and dark ink (#111111)

INSERT INTO public.email_templates (key, name, subject, body_html, enabled, trigger_event, trigger_stage, days_offset)
VALUES
-- DAY 1
(
    'day_1_orientation',
    'Day 1: Hackathon Kickoff & Orientation',
    '🚀 Day 1 Kickoff: Welcome to AI Video Hackathon 2026 - Getting Started (ID: {{registration_id}})',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 1 · Hackathon Kickoff</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">Welcome to AI Video Hackathon 2026!</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">Today marks the official Day 1 of the <strong>AI Video Hackathon 2026</strong> organized by <strong>THE AI SCHOOL</strong>! Over the next 10 days, you will push the boundaries of generative AI to script, storyboard, generate, and edit an exceptional AI video.</p>
        
        <div style="background-color: #F8F9FA; border: 1.5px solid #111111; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; text-transform: uppercase; color: #64748B;">Your Registration Credentials</p>
            <p style="margin: 0 0 4px 0; font-size: 15px;"><strong>Registration ID:</strong> <code style="font-family: monospace; background: #FFF1F2; color: #E31B23; padding: 2px 6px; border-radius: 4px; font-weight: 700;">{{registration_id}}</code></p>
            <p style="margin: 0; font-size: 15px;"><strong>Selected Challenge:</strong> <strong>{{problem_statement}}</strong></p>
        </div>

        <h3 style="font-size: 16px; font-weight: 800; margin: 20px 0 10px 0; color: #111111;">🎯 Your Goals for Today:</h3>
        <ul style="padding-left: 20px; font-size: 15px; margin: 0 0 20px 0;">
            <li style="margin-bottom: 8px;">Deconstruct your chosen problem statement (<strong>{{problem_statement}}</strong>).</li>
            <li style="margin-bottom: 8px;">Set up your creative workspace and AI tool stack (ChatGPT / Claude / Gemini for scriptwriting).</li>
            <li style="margin-bottom: 8px;">Begin drafting your core video hook, logline, and concept pitch.</li>
        </ul>

        <div style="background-color: #FFF1F2; border-left: 4px solid #E31B23; padding: 14px 18px; margin: 20px 0; border-radius: 0 8px 8px 0;">
            <p style="margin: 0; font-size: 14px; color: #991B1B; font-weight: 600;">Remember: Stage 1 submissions require a single PDF document containing your Idea, Script, and Screenplay.</p>
        </div>

        <p style="font-size: 15px; margin: 24px 0 8px 0;">Let''s build something unforgettable!</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    1,
    0
),

-- DAY 2
(
    'day_2_scriptwriting',
    'Day 2: Scriptwriting & Prompt Architecture',
    '✍️ Day 2: Crafting Your Master Screenplay - AI Video Hackathon 2026',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 2 · Screenplay Focus</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">The Power of a Structured Script</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">A great AI video starts with a bulletproof screenplay. Today is dedicated to locking in your narrative arc, visual cues, and scene-by-scene timing for <strong>{{problem_statement}}</strong>.</p>
        
        <div style="background-color: #F8F9FA; border: 1.5px solid #111111; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 10px 0; color: #111111;">💡 Best Practices for Stage 1 Screenplay:</h3>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 6px;"><strong>The 3-Second Hook:</strong> Grab viewer attention immediately before they scroll away.</li>
                <li style="margin-bottom: 6px;"><strong>Scene Descriptions:</strong> Explicitly describe camera angles (e.g. <em>Close-up, 35mm lens, cinematic anamorphic bokeh</em>).</li>
                <li style="margin-bottom: 6px;"><strong>Audio & Voiceover Notes:</strong> Script the exact voiceover lines, tone, and sound design layers.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 16px 0;">Compile your concept notes and finalized screenplay into a clean PDF ready for Stage 1 upload.</p>
        
        <p style="font-size: 15px; margin: 24px 0 8px 0;">Keep the momentum going,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    1,
    1
),

-- DAY 3
(
    'day_3_stage1_reminder',
    'Day 3: Stage 1 Final Submission Call',
    '⏰ Day 3 Reminder: Finalize & Submit Stage 1 Document (Registration: {{registration_id}})',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 3 · Stage 1 Milestone</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">Submit Your Stage 1 Document</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">Stage 1 is the foundational milestone of the hackathon! If you haven''t submitted your <strong>Idea, Script & Screenplay</strong> document yet, today is the day to submit it through the portal.</p>
        
        <div style="background-color: #FFF1F2; border: 2px solid #E31B23; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 800; color: #991B1B; text-transform: uppercase;">Stage 1 Submission Checklist:</p>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0; color: #111111;">
                <li style="margin-bottom: 6px;">Single combined PDF document (Max 50MB).</li>
                <li style="margin-bottom: 6px;">Includes: Problem analysis, story synopsis, character profiles, full script.</li>
                <li style="margin-bottom: 0;">Submit via the official website under the <strong>Submissions</strong> tab using ID: <code>{{registration_id}}</code>.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 16px 0;">Once submitted, you will receive an instant confirmation email with your unique Submission Reference.</p>
        
        <p style="font-size: 15px; margin: 24px 0 8px 0;">Best of luck with your submission,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    1,
    2
),

-- DAY 4
(
    'day_4_stage2_kickoff',
    'Day 4: Stage 2 Opens - Visual Design & Image Prompting',
    '🎨 Day 4: Stage 2 is Live! Style Frames & AI Image Generation',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 4 · Stage 2 Opening</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">Stage 2: Key Visual Frames & Motion</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">Congratulations on completing your narrative foundation! Today we enter <strong>Stage 2: Visual Style Frames & Motion Design</strong>.</p>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">In this phase, you will bring your screenplay to life visually using image generation models (Midjourney, Flux, Stable Diffusion, Ideogram, or DALL-E 3) to establish character and aesthetic consistency.</p>

        <div style="background-color: #F8F9FA; border: 1.5px solid #111111; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 10px 0; color: #111111;">🎯 Stage 2 Objectives:</h3>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 6px;">Generate key style frames that capture the lighting, mood, and character traits.</li>
                <li style="margin-bottom: 6px;">Maintain visual consistency across angles and lighting scenarios.</li>
                <li style="margin-bottom: 0;">Prepare sample test motion clips or animated storyboard frames.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 24px 0 8px 0;">Unleash your visual imagination,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    2,
    3
),

-- DAY 5
(
    'day_5_ai_motion_video',
    'Day 5: Video Generation Engines & Motion Control',
    '🎬 Day 5: Animating Frames with Video AI (Kling, Runway, Luma & Pika)',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 5 · Motion Engineering</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">Breathing Life into Static Frames</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">We are halfway through the hackathon! Today is focused on turning your static style frames into dynamic video shots using cutting-edge AI video generators.</p>
        
        <div style="background-color: #F8F9FA; border: 1.5px solid #111111; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 10px 0; color: #111111;">⚡ Recommended Tools & Techniques:</h3>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 8px;"><strong>Image-to-Video:</strong> Use Runway Gen-3, Kling AI, Luma Dream Machine, or Minimax Hailuo with your Day 4 keyframes as first-frame anchors.</li>
                <li style="margin-bottom: 8px;"><strong>Camera Movement Prompts:</strong> Use explicit camera directives: <em>"Slow orbit around character", "Dolly zoom back", "Cinematic drone tracking shot"</em>.</li>
                <li style="margin-bottom: 0;"><strong>Seed Consistency:</strong> Keep seeds and motion strength parameters noted down for reproducible results.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 24px 0 8px 0;">Experiment boldy today,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    2,
    4
),

-- DAY 6
(
    'day_6_stage2_reminder',
    'Day 6: Stage 2 Submission Approaching',
    '⚡ Day 6: Finalize Stage 2 Frames & Motion Submission (ID: {{registration_id}})',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 6 · Stage 2 Deadline Check</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">Stage 2 Submission Window Closing Soon</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">Stage 2 (Key Frames & Motion Design) submissions are being reviewed. Make sure your team submits your visual storyboard and test motion links before the stage deadline.</p>
        
        <div style="background-color: #FFF1F2; border: 2px solid #E31B23; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <p style="margin: 0 0 8px 0; font-size: 14px; font-weight: 800; color: #991B1B;">What to Upload for Stage 2:</p>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 6px;">Visual Storyboard / Style Frame document (PDF or image bundle).</li>
                <li style="margin-bottom: 6px;">Optional Media Link (Google Drive / YouTube Unlisted / Vimeo) showcasing motion tests.</li>
                <li style="margin-bottom: 0;">Use your Registration ID: <code style="font-weight: 700;">{{registration_id}}</code> on the submission form.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 24px 0 8px 0;">Keep pushing forward,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    2,
    5
),

-- DAY 7
(
    'day_7_audio_voiceover',
    'Day 7: Audio, Voiceover & Sound Design Integration',
    '🎙️ Day 7: Voiceover, Foley & Soundscape - The Secret to Cinematic Impact',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 7 · Sound & Audio</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">Sound is 50% of the Video Experience</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">Even the most breathtaking visuals fall flat without pristine audio. Today is all about generating emotive voiceovers, immersive sound effects, and dynamic musical scoring.</p>
        
        <div style="background-color: #F8F9FA; border: 1.5px solid #111111; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 10px 0; color: #111111;">🎧 Audio Toolkit Recommendations:</h3>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 8px;"><strong>AI Voiceovers:</strong> ElevenLabs / Play.ht for realistic vocal cadence, emotion, and pacing.</li>
                <li style="margin-bottom: 8px;"><strong>Sound Effects & Foley:</strong> ElevenLabs Sound Effects, Freesound, or Epidemic Sound for ambient atmosphere and impact sounds.</li>
                <li style="margin-bottom: 0;"><strong>Soundtrack:</strong> Suno AI, Udio, or royalty-free stems tailored to the emotional beats of your film.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 24px 0 8px 0;">Make your sound design shine,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    3,
    6
),

-- DAY 8
(
    'day_8_editing_color',
    'Day 8: Editing, Pacing & Color Grading',
    '✂️ Day 8: Assembling the Rough Cut - Editing & Color Science',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 8 · Post-Production</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">The Edit Room: Assembly & Color</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">We are in the homestretch! Today, import all your generated shots into your NLE of choice (Premiere Pro, DaVinci Resolve, CapCut, or Final Cut Pro) to assemble your full rough cut.</p>
        
        <div style="background-color: #F8F9FA; border: 1.5px solid #111111; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 10px 0; color: #111111;">🎯 Post-Production Priorities:</h3>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 6px;"><strong>Pacing & Trim:</strong> Cut unnecessary frames — keep the energy high and narrative tight.</li>
                <li style="margin-bottom: 6px;"><strong>Color Harmonization:</strong> Apply a cohesive LUT or grade across clips from different AI generators so the video feels like one world.</li>
                <li style="margin-bottom: 0;"><strong>Captions & Titles:</strong> Add elegant on-screen typography to accentuate the message.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 24px 0 8px 0;">Shape your masterpiece,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    3,
    7
),

-- DAY 9
(
    'day_9_final_countdown',
    'Day 9: Final Cut Polish & Pre-Submission Checklist',
    '🚨 Day 9: 24 Hours Left! Final Cut Polish & Submission Checklist (ID: {{registration_id}})',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 9 · 24-Hour Alert</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">The 24-Hour Countdown Begins</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">Only 24 hours remain until the final submission window closes for the <strong>AI Video Hackathon 2026</strong>. It''s time for final render checks, upscaling, and submission prep!</p>
        
        <div style="background-color: #FFF1F2; border: 2px solid #E31B23; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 10px 0; color: #991B1B;">Final Submission Verification Checklist:</h3>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 6px;">Resolution: 1080p or 4K, 16:9 widescreen or 9:16 vertical depending on problem statement.</li>
                <li style="margin-bottom: 6px;">Audio levels: Dialogue clear and balanced without clipping.</li>
                <li style="margin-bottom: 6px;">Upload video to Google Drive / YouTube (Public or Unlisted) / Vimeo and ensure <strong>link sharing permissions are set to "Anyone with link can view"</strong>.</li>
                <li style="margin-bottom: 0;">Provide your production brief document with prompts and tool details.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 16px 0;">Do not wait until the last minute — avoid rush-hour internet hiccups by submitting early.</p>
        
        <p style="font-size: 15px; margin: 24px 0 8px 0;">Bring it home,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    3,
    8
),

-- DAY 10
(
    'day_10_grand_finale',
    'Day 10: Hackathon Wrap & Grand Finale Announcement',
    '🏆 Day 10 Finale: Submissions Closed! Judging & Results Schedule',
    '<div style="font-family: -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #111111; max-width: 620px; margin: 0 auto; padding: 24px; border: 2px solid #111111; border-radius: 12px; background-color: #ffffff;">
        <div style="border-bottom: 2px solid #111111; padding-bottom: 16px; margin-bottom: 24px;">
            <span style="background-color: #E31B23; color: #ffffff; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px;">Day 10 · Grand Finale</span>
            <h1 style="color: #111111; font-size: 24px; margin: 12px 0 0 0; font-weight: 900;">You Did It! That''s a Wrap on AI Video Hackathon 2026</h1>
        </div>
        
        <p style="font-size: 15px; margin: 0 0 16px 0;">Hi <strong>{{name}}</strong>,</p>
        <p style="font-size: 15px; margin: 0 0 16px 0;">A huge congratulations on reaching the finish line of the <strong>AI Video Hackathon 2026</strong>! Over the past 10 days, you took an idea from raw concept to a fully realized AI-generated video work of art.</p>
        
        <div style="background-color: #F8F9FA; border: 1.5px solid #111111; border-radius: 8px; padding: 18px; margin: 20px 0;">
            <h3 style="font-size: 15px; font-weight: 800; margin: 0 0 10px 0; color: #111111;">📅 What Happens Next:</h3>
            <ul style="padding-left: 20px; font-size: 14px; margin: 0;">
                <li style="margin-bottom: 8px;"><strong>Jury Evaluation:</strong> Our panel of filmmakers, AI researchers, and creative directors is now reviewing all submitted work against creativity, prompt craftsmanship, audio design, and visual coherence.</li>
                <li style="margin-bottom: 8px;"><strong>Shortlist & Community Showcase:</strong> Top finalists will be featured on the official THE AI SCHOOL channel.</li>
                <li style="margin-bottom: 0;"><strong>Awards Ceremony:</strong> Winners and certificates of achievement will be announced and emailed to all participants.</li>
            </ul>
        </div>

        <p style="font-size: 15px; margin: 16px 0;">Thank you for being part of this historic event and shaping the future of generative cinema.</p>
        
        <p style="font-size: 15px; margin: 24px 0 8px 0;">With deep admiration,</p>
        <p style="font-size: 15px; margin: 0; font-weight: 700;">Team THE AI SCHOOL</p>
    </div>',
    true,
    'manual',
    3,
    9
)
ON CONFLICT (key) DO UPDATE SET
    name = EXCLUDED.name,
    subject = EXCLUDED.subject,
    body_html = EXCLUDED.body_html,
    enabled = EXCLUDED.enabled,
    trigger_event = EXCLUDED.trigger_event,
    trigger_stage = EXCLUDED.trigger_stage,
    days_offset = EXCLUDED.days_offset;
