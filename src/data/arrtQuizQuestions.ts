import { QuizCategory, QuizQuestion } from '../types';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  'Patient Care',
  'Safety',
  'Image Production',
  'Procedures',
];

export const ARRT_PASSING_PERCENT = 75;

/**
 * 120-Question ARRT Radiography Registry Question Bank:
 * - Questions 1–100: Core ARRT Registry baseline bank (cleaned clinical formatting; Q75 clarified for left posterior lower ribs).
 * - Questions 101–120: High-yield ARRT Radiography clinical expansion (+5 per domain: Metformin/ACR, Informed Consent,
 *   Lab Values, ET/CVC Lines, Sterile Field, Inverse Square Law, 15% Rule, AAPM/NCRP Shielding Consensus, ARS,
 *   Gestational Radiosensitivity, Characteristic vs. Bremsstrahlung, Grid Cutoff, Quantum Mottle, Exposure Linearity QC,
 *   DICOM/HL7/Bit Depth, Pediatric Chest, Inlet/Outlet Pelvis, Swimmer's Lateral, Lateral Chest, Oral GI Contrast).
 */
export const INITIAL_ARRT_QUIZ_QUESTIONS: QuizQuestion[] = [
  // ==========================================================================
  // PATIENT CARE (1–20 Baseline)
  // ==========================================================================
  {
    id: 'ARRT-Q001',
    questionNumber: 1,
    category: 'Patient Care',
    subcategory: 'Contrast Media & Pharmacology',
    question:
      'A patient scheduled for an intravenous contrast-enhanced study reports a severe anaphylactic reaction to shellfish and a history of asthma, though they have never received iodinated contrast media. According to ACR guidelines, what is the appropriate premedication and screening protocol?',
    options: [
      'Proceed with standard low-osmolar iodinated contrast without corticosteroid premedication.',
      'Administer a 13-hour oral prednisone and diphenhydramine premedication regimen prior to contrast.',
      'Cancel the iodinated contrast study permanently due to cross-reactivity between shellfish iodine and contrast.',
      'Switch to high-osmolar ionic contrast media to reduce hypersensitivity risk.',
    ],
    correctAnswer: 'Proceed with standard low-osmolar iodinated contrast without corticosteroid premedication.',
    explanation:
      'Per the ACR Manual on Contrast Media, shellfish allergy is caused by tropomyosin proteins—not elemental iodine—and does not require corticosteroid premedication. While asthma slightly increases baseline reaction risk, premedication is reserved for patients with a prior allergic-like reaction to iodinated contrast.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q002',
    questionNumber: 2,
    category: 'Patient Care',
    subcategory: 'Infection Control',
    question:
      'During a mobile chest radiograph in a negative-pressure airborne isolation room for a patient with active measles (rubeola), which sequence represents the proper doffing order of personal protective equipment (PPE) to prevent self-contamination?',
    options: [
      'Remove gloves, remove gown, exit room, and remove N95 respirator outside.',
      'Remove N95 respirator, remove gown, remove gloves, and exit room.',
      'Remove gown, remove N95 respirator, remove gloves, and exit room.',
      'Exit room first, then remove gloves, N95 respirator, and gown in the hallway.',
    ],
    correctAnswer: 'Remove gloves, remove gown, exit room, and remove N95 respirator outside.',
    explanation:
      'Gloves are the most contaminated item and are removed first, followed by the gown before leaving the room. Because measles is transmitted via airborne droplet nuclei, the N95 respirator must remain in place until after exiting the negative-pressure room and closing the door.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q003',
    questionNumber: 3,
    category: 'Patient Care',
    subcategory: 'Patient Transfers & Tubes/Lines',
    question:
      "While transporting a patient with a closed-system urinary catheter bag from a wheelchair onto the radiographic table, where must the drainage bag be positioned relative to the patient's bladder?",
    options: [
      'Below the level of the bladder without touching the floor.',
      "On the patient's abdomen to prevent tubing tension during transfer.",
      'Above the level of the bladder to maintain positive pressure.',
      'Clamped and resting directly on the floor beside the table.',
    ],
    correctAnswer: 'Below the level of the bladder without touching the floor.',
    explanation:
      'Keeping the urinary drainage bag below bladder level uses gravity to prevent retrograde flow of urine into the bladder, which can cause urinary tract infections, while keeping it off the floor prevents external contamination.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q004',
    questionNumber: 4,
    category: 'Patient Care',
    subcategory: 'Patient Transfers & Immobilization',
    question:
      'A patient with a suspected C5–C6 cervical spine fracture arrives on a rigid backboard with a cervical collar in place. When transferring the patient to the radiographic table for horizontal beam imaging, which transfer method is mandatory?',
    options: [
      'Four-person logroll or slide-board transfer maintaining inline spinal stabilization',
      'Two-person under-axilla and knee lift without removing the backboard',
      'Single-person draw-sheet pull after loosening the cervical collar',
      'Assisted stand-and-pivot transfer using a gait belt',
    ],
    correctAnswer: 'Four-person logroll or slide-board transfer maintaining inline spinal stabilization',
    explanation:
      'Suspected cervical spine fractures require strict spinal precautions using a coordinated multi-person logroll or slide-board transfer with one person dedicated to maintaining manual inline stabilization of the head and neck.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q005',
    questionNumber: 5,
    category: 'Patient Care',
    subcategory: 'Medical Emergencies',
    question:
      'Immediately following an intravenous bolus injection of nonionic iodinated contrast media, a patient develops facial flushing, inspiratory stridor, hoarseness, and a drop in blood pressure from 124/80 mmHg to 82/48 mmHg. Which medication and route represent the first-line emergency treatment?',
    options: [
      'Intramuscular epinephrine (1:1000 concentration) into the anterolateral thigh',
      'Oral diphenhydramine (50 mg) with water',
      'Sublingual nitroglycerin (0.4 mg)',
      'Intravenous furosemide (40 mg) bolus',
    ],
    correctAnswer: 'Intramuscular epinephrine (1:1000 concentration) into the anterolateral thigh',
    explanation:
      'Inspiratory stridor (laryngeal edema) combined with hypotension indicates severe anaphylaxis. Intramuscular epinephrine (1:1000, typically 0.3 mg in adults) into the mid-outer thigh (vastus lateralis) is the immediate first-line treatment.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q006',
    questionNumber: 6,
    category: 'Patient Care',
    subcategory: 'Contrast Media & IV Access',
    question:
      'A technologist prepares to inject contrast through a peripherally inserted central catheter (PICC) using a mechanical power injector at 4.0 mL/sec. Which verification step is mandatory prior to initiating the injection?',
    options: [
      'Confirm the catheter is explicitly labeled as power-injectable and check its maximum PSI rating.',
      'Flush the line with 20 mL of heparinized saline and set the injector to 500 PSI.',
      'Advance the PICC tip 2 cm deeper into the right atrium before connecting the tubing.',
      'Use any standard silicone PICC line as long as the flow rate stays below 5.0 mL/sec.',
    ],
    correctAnswer: 'Confirm the catheter is explicitly labeled as power-injectable and check its maximum PSI rating.',
    explanation:
      'Standard PICC lines can rupture under high pressure, causing catheter embolism or vessel trauma. Only catheters explicitly manufactured and labeled as power-injectable (e.g., PowerPICC) may be used with power injectors, strictly within their rated flow and PSI limits.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q007',
    questionNumber: 7,
    category: 'Patient Care',
    subcategory: 'Medical Emergencies',
    question:
      "During a barium enema examination on an elderly patient, the patient suddenly complains of severe, sharp abdominal pain, becomes diaphoretic, and exhibits a rigid, board-like abdomen. What is the technologist's immediate priority?",
    options: [
      'Clamp the enema tubing, stop the study immediately, and notify the radiologist.',
      'Lower the enema bag below table height to drain the barium and continue fluoroscopy.',
      'Administer 10 L/min oxygen and ask the patient to perform a Valsalva maneuver.',
      'Deflate the retention balloon and assist the patient to walk to the restroom.',
    ],
    correctAnswer: 'Clamp the enema tubing, stop the study immediately, and notify the radiologist.',
    explanation:
      'Sudden severe abdominal pain with a rigid, board-like abdomen during a barium enema suggests bowel perforation and potential barium peritonitis—a life-threatening emergency. Stop barium inflow immediately and summon the radiologist and emergency response team.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q008',
    questionNumber: 8,
    category: 'Patient Care',
    subcategory: 'Tubes, Drains & Lines',
    question:
      'When performing an upright chest radiograph on a patient with a chest tube connected to a three-chamber water-seal drainage system, what precaution must be maintained throughout the procedure?',
    options: [
      "Keep the drainage collection unit upright and below the level of the patient's chest.",
      'Clamp the chest tube securely with hemostats before moving the patient upright.',
      "Place the drainage unit on the stretcher beside the patient's shoulder.",
      'Disconnect the suction tubing and submerge the open end in sterile water.',
    ],
    correctAnswer: "Keep the drainage collection unit upright and below the level of the patient's chest.",
    explanation:
      'A chest tube drainage system must always remain upright and below chest level to maintain the water seal and prevent fluid reflux into the pleural space. Clamping a chest tube without a physician order can precipitate a tension pneumothorax.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q009',
    questionNumber: 9,
    category: 'Patient Care',
    subcategory: 'Ethics & Legal Issues',
    question:
      "A competent adult patient refuses a portable abdominal radiograph ordered by the attending physician, stating they do not want any more radiation. The technologist tells the patient, 'If you don't let me take this X-ray, I won't bring you your lunch tray.' Which intentional tort has the technologist committed?",
    options: ['Assault', 'Battery', 'False imprisonment', 'Defamation'],
    correctAnswer: 'Assault',
    explanation:
      'Assault is the threat or attempt to injure or touch another person without consent, or coercion that places a person in apprehension of nonconsensual contact/harm. Battery occurs if the technologist actually touches or radiographs the patient against their will.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q010',
    questionNumber: 10,
    category: 'Patient Care',
    subcategory: 'Vital Signs & Patient Assessment',
    question:
      "While monitoring a patient's vital signs in the radiology holding area, the technologist records a resting adult pulse of 46 beats/min, blood pressure of 118/76 mmHg, and a respiratory rate of 16 breaths/min. How is the patient's heart rate classified?",
    options: ['Bradycardia', 'Normal sinus rhythm', 'Tachycardia', 'Tachypnea'],
    correctAnswer: 'Bradycardia',
    explanation:
      'Normal resting adult heart rate ranges from 60 to 100 beats/min. A heart rate below 60 beats/min is defined as bradycardia (whereas >100 beats/min is tachycardia).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q011',
    questionNumber: 11,
    category: 'Patient Care',
    subcategory: 'Oxygen Therapy & Respiratory Care',
    question:
      'A patient with a history of chronic obstructive pulmonary disease (COPD) requires supplemental oxygen during a lengthy fluoroscopic swallowing study. Unless otherwise ordered by a physician, what is the maximum safe oxygen flow rate via nasal cannula for a patient with severe COPD?',
    options: [
      '1 L/min to 2 L/min',
      '6 L/min to 8 L/min',
      '10 L/min to 12 L/min',
      '15 L/min via non-rebreather mask',
    ],
    correctAnswer: '1 L/min to 2 L/min',
    explanation:
      'Patients with severe COPD can retain carbon dioxide (CO₂) and rely partially on hypoxic respiratory drive; high-flow oxygen can worsen hypercapnia and suppress ventilation. Low flow rates of 1–2 L/min are standard unless specifically directed otherwise.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q012',
    questionNumber: 12,
    category: 'Patient Care',
    subcategory: 'Gastrointestinal Preparation & Procedures',
    question:
      'Before inserting a rectal catheter for a single-contrast barium enema, the technologist places the patient in the left lateral decubitus position with the right knee flexed forward. What is the primary anatomical advantage of this Sims position?',
    options: [
      'It relaxes the anal sphincter and aligns the rectal ampulla with the insertion path.',
      'It prevents barium from entering the sigmoid colon prematurely.',
      'It elevates the hepatic flexure above the costal margin.',
      'It compresses the inferior vena cava to stabilize blood pressure.',
    ],
    correctAnswer: 'It relaxes the anal sphincter and aligns the rectal ampulla with the insertion path.',
    explanation:
      'The left Sims position relaxes the external anal sphincter and straightens the anorectal angle, allowing safe, gentle insertion of the enema tip along the natural curve of the rectum.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q013',
    questionNumber: 13,
    category: 'Patient Care',
    subcategory: 'Medical Emergencies',
    question:
      'A diabetic patient who took their morning dose of rapid-acting insulin prior to a fasting gastrointestinal series becomes irritable, tremulous, diaphoretic, and confused in the examination room. Assuming the patient is conscious and able to swallow safely, what is the most appropriate immediate intervention?',
    options: [
      'Administer 15 g of fast-acting oral carbohydrates, such as fruit juice or glucose tablets.',
      'Administer an immediate subcutaneous dose of regular insulin.',
      'Place the patient in the Trendelenburg position and withhold all oral intake.',
      'Begin chest compressions and call a cardiac arrest code.',
    ],
    correctAnswer: 'Administer 15 g of fast-acting oral carbohydrates, such as fruit juice or glucose tablets.',
    explanation:
      "Diaphoresis, tremors, irritability, and confusion in a fasting insulin-treated patient indicate acute hypoglycemia. Following the '15-15 rule,' a conscious patient able to swallow should receive 15 g of fast-acting oral glucose/juice immediately.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q014',
    questionNumber: 14,
    category: 'Patient Care',
    subcategory: 'Venipuncture & IV Access',
    question:
      'When performing venipuncture in the antecubital fossa for an intravenous contrast injection, which vein is preferred first due to its large caliber, superficial location, and minimal tendency to roll?',
    options: ['Median cubital vein', 'Basilic vein', 'Dorsal metacarpal vein', 'Great saphenous vein'],
    correctAnswer: 'Median cubital vein',
    explanation:
      'The median cubital vein is well-anchored in the center of the antecubital fossa, has a large lumen suitable for power injection, and is distant from the brachial artery and median nerve (unlike the basilic vein).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q015',
    questionNumber: 15,
    category: 'Patient Care',
    subcategory: 'Infection Control',
    question:
      'A patient with neutropenia following bone marrow transplantation is brought to the radiology department for a chest radiograph. Which infection control precaution must the technologist follow?',
    options: [
      'Protective (neutropenic) isolation: wear a surgical mask and disinfect equipment before contact.',
      'Airborne precautions: place the patient in a negative-pressure room and wear an N95 mask.',
      'Contact precautions only: wear a gown and gloves to protect the technologist from the patient.',
      'No special precautions beyond standard hand hygiene after the examination.',
    ],
    correctAnswer: 'Protective (neutropenic) isolation: wear a surgical mask and disinfect equipment before contact.',
    explanation:
      'Protective (reverse) isolation protects severely immunocompromised/neutropenic patients from pathogens carried by healthcare workers or equipment. The technologist wears a clean mask, gown, and gloves and thoroughly sanitizes the IR and equipment prior to contact.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q016',
    questionNumber: 16,
    category: 'Patient Care',
    subcategory: 'Contrast Media Complications',
    question:
      'During a power-injected intravenous contrast study, the patient complains of burning pain at the antecubital IV site, and the technologist observes localized swelling and blanching of the skin. After immediately stopping the injection and removing the catheter, what is the appropriate initial local management?',
    options: [
      'Elevate the affected extremity above heart level and apply a cold or warm compress per protocol.',
      'Apply a tight tourniquet proximal to the site for 30 minutes.',
      'Massage the swollen area vigorously to disperse the contrast into deep muscle.',
      'Inject 10 mL of sterile water directly into the subcutaneous bleb.',
    ],
    correctAnswer: 'Elevate the affected extremity above heart level and apply a cold or warm compress per protocol.',
    explanation:
      'Contrast extravasation is managed by immediately halting the injection, elevating the limb above heart level to reduce hydrostatic capillary pressure and edema, applying compresses per institutional protocol, and assessing distal neurovascular status.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q017',
    questionNumber: 17,
    category: 'Patient Care',
    subcategory: 'Ethics & Legal Issues',
    question:
      'Which statement accurately describes the legal concept of respondeat superior as it applies to a radiologic technologist working in a hospital?',
    options: [
      'The hospital employer may be held vicariously liable for negligent acts committed by the technologist within the scope of employment.',
      "The technologist is completely immune from personal lawsuits when following a physician's order.",
      'The patient assumes all legal responsibility for medical errors once informed consent is signed.',
      'The radiologist is legally responsible for criminal acts committed by hospital staff off duty.',
    ],
    correctAnswer:
      'The hospital employer may be held vicariously liable for negligent acts committed by the technologist within the scope of employment.',
    explanation:
      "Respondeat superior ('let the master answer') holds an employer vicariously liable for the negligent acts of employees acting within the scope of their employment, though the technologist still retains individual professional liability.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q018',
    questionNumber: 18,
    category: 'Patient Care',
    subcategory: 'Patient Transfers',
    question:
      'A patient with a history of left-sided hemiplegia following a cerebrovascular accident needs to be transferred from a wheelchair onto the radiographic table. How should the wheelchair be positioned to ensure the safest transfer?',
    options: [
      "At a 45° angle to the table with the patient's strong right side closest to the table.",
      "At a 45° angle to the table with the patient's weak left side closest to the table.",
      'Directly perpendicular (90°) to the foot of the table with brakes unlocked.',
      'Parallel to the table with the weak left side facing the table.',
    ],
    correctAnswer: "At a 45° angle to the table with the patient's strong right side closest to the table.",
    explanation:
      "Positioning the wheelchair at a 45° angle with the patient's unaffected (strong) side closest to the destination allows the patient to pivot safely on their strong leg and reach toward the table with their strong arm.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q019',
    questionNumber: 19,
    category: 'Patient Care',
    subcategory: 'Infection Control',
    question:
      'During a mobile radiographic procedure on a patient with Clostridioides difficile (C. diff) colitis, which hand hygiene method is strictly required after removing gloves?',
    options: [
      'Washing hands thoroughly with soap and water for at least 20 seconds',
      'Rubbing hands with 70% isopropyl alcohol-based hand sanitizer until dry',
      'Wiping hands with a chlorhexidine-impregnated cloth',
      'Rinsing hands briefly under cold water without friction',
    ],
    correctAnswer: 'Washing hands thoroughly with soap and water for at least 20 seconds',
    explanation:
      'C. diff forms hardy bacterial spores that are resistant to alcohol-based hand rubs. Mechanical friction with soap and running water is mandatory to physically remove spores from the skin.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q020',
    questionNumber: 20,
    category: 'Patient Care',
    subcategory: 'Medical Documentation',
    question:
      "Which documentation practice is legally and clinically required when an error is made in a patient's electronic or paper medical record?",
    options: [
      "Draw a single line through a paper entry, write 'error' with initials and date, or append an addendum electronically.",
      'Completely erase or black out the incorrect entry so it cannot be misread.',
      'Delete the entire clinical note and rewrite it from scratch without noting the change.',
      'Use correction fluid on paper charts and backdate the corrected entry.',
    ],
    correctAnswer:
      "Draw a single line through a paper entry, write 'error' with initials and date, or append an addendum electronically.",
    explanation:
      "Medical records are legal documents. Entries must never be obliterated, erased, or deleted; corrections require a single line through the original text (leaving it legible) with 'error,' initials, date/time, or a formal electronic addendum.",
    active: true,
    source: 'ARRT Baseline',
  },

  // ==========================================================================
  // SAFETY (21–40 Baseline)
  // ==========================================================================
  {
    id: 'ARRT-Q021',
    questionNumber: 21,
    category: 'Safety',
    subcategory: 'Radiation Physics & Interactions',
    question:
      'When an incident X-ray photon interacts with an inner-shell (K-shell) electron of a tissue atom, ejecting the electron and transferring all of its energy so the photon ceases to exist, which interaction has occurred?',
    options: [
      'Photoelectric absorption',
      'Compton scattering',
      'Coherent (classical) scattering',
      'Pair production',
    ],
    correctAnswer: 'Photoelectric absorption',
    explanation:
      'In photoelectric absorption, an incident X-ray photon transfers 100% of its energy to an inner-shell electron, ejecting a photoelectron and completely absorbing the photon, which creates bright radiographic contrast (e.g., bone).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q022',
    questionNumber: 22,
    category: 'Safety',
    subcategory: 'Radiation Physics & Interactions',
    question:
      'How does the probability of photoelectric absorption vary with the atomic number (Z) of the absorber and the energy (E) of the incident X-ray photon?',
    options: [
      'Directly proportional to Z³ and inversely proportional to E³',
      'Directly proportional to E³ and inversely proportional to Z³',
      'Independent of atomic number (Z) and directly proportional to E',
      'Directly proportional to tissue mass density only',
    ],
    correctAnswer: 'Directly proportional to Z³ and inversely proportional to E³',
    explanation:
      'The probability of photoelectric interaction is proportional to Z³ / E³. High-atomic-number materials (bone, barium, iodine) strongly absorb low-energy photons via the photoelectric effect.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q023',
    questionNumber: 23,
    category: 'Safety',
    subcategory: 'Dose Limits & Regulations',
    question:
      'According to NCRP Report No. 116, what is the annual occupational effective dose limit for a radiologic technologist, and what is the cumulative lifetime effective dose limit?',
    options: [
      '50 mSv annually; 10 mSv × age in years cumulatively',
      '5 mSv annually; 50 mSv cumulatively',
      '150 mSv annually; 500 mSv cumulatively',
      '1 mSv annually; 100 mSv cumulatively',
    ],
    correctAnswer: '50 mSv annually; 10 mSv × age in years cumulatively',
    explanation:
      'NCRP Report No. 116 establishes an annual occupational whole-body effective dose limit of 50 mSv (5 rem) and a cumulative lifetime effective dose limit of 10 mSv × age (1 rem × age).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q024',
    questionNumber: 24,
    category: 'Safety',
    subcategory: 'Dose Limits & Regulations',
    question:
      'A pregnant radiologic technologist formally declares her pregnancy in writing to her employer. According to NCRP Report No. 116, what is the total equivalent dose limit to the embryo/fetus for the entire gestation period, and what is the monthly limit?',
    options: [
      '5.0 mSv total gestation; 0.5 mSv per month',
      '50 mSv total gestation; 5.0 mSv per month',
      '1.0 mSv total gestation; 0.1 mSv per month',
      '15 mSv total gestation; 1.5 mSv per month',
    ],
    correctAnswer: '5.0 mSv total gestation; 0.5 mSv per month',
    explanation:
      'Once pregnancy is declared, the embryo/fetus equivalent dose limit is 5.0 mSv (0.5 rem) for the entire gestation period, with a monthly rate limit not exceeding 0.5 mSv (0.05 rem).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q025',
    questionNumber: 25,
    category: 'Safety',
    subcategory: 'Personnel Monitoring',
    question:
      'During a fluoroscopic procedure, where should a declared pregnant technologist wear her fetal personnel dosimeter?',
    options: [
      'At waist level, underneath the lead protective apron',
      'At collar level, outside the lead protective apron',
      'Pinned to the back of the scrub top at mid-thoracic level',
      'On the dominant wrist outside the protective gloves',
    ],
    correctAnswer: 'At waist level, underneath the lead protective apron',
    explanation:
      'The fetal dosimeter must be worn at waist/abdomen level beneath the lead apron to accurately reflect the attenuated radiation dose reaching the embryo/fetus, while the primary collar badge remains outside the apron at the neck.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q026',
    questionNumber: 26,
    category: 'Safety',
    subcategory: 'Radiation Quantities & Units',
    question:
      'Which radiation weighting factor (WR) is assigned to diagnostic X-rays, gamma rays, and beta particles when converting absorbed dose (Gy) to equivalent dose (Sv)?',
    options: ['1', '5', '10', '20'],
    correctAnswer: '1',
    explanation:
      'Low-LET radiations—including diagnostic X-rays, gamma rays, and beta particles—have a radiation weighting factor (WR) of 1, making 1 Gy of absorbed dose equal to 1 Sv of equivalent dose (whereas alpha particles have WR = 20).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q027',
    questionNumber: 27,
    category: 'Safety',
    subcategory: 'Radiobiology',
    question:
      'What is the primary mechanism by which low-LET diagnostic X-rays cause biological damage to cellular DNA in human tissue?',
    options: [
      'Indirect action via the radiolysis of water into free radicals',
      'Direct ionization of the DNA sugar-phosphate backbone by alpha particles',
      'Thermal heating of cellular organelles above 45°C',
      'Neutron capture within nuclear nitrogen atoms',
    ],
    correctAnswer: 'Indirect action via the radiolysis of water into free radicals',
    explanation:
      'Because human cells are roughly 80% water and diagnostic X-rays are sparsely ionizing (low LET), approximately 95% of cellular damage occurs indirectly when X-rays ionize water molecules into reactive free radicals (OH•, H•) that diffuse to damage DNA.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q028',
    questionNumber: 28,
    category: 'Safety',
    subcategory: 'Radiobiology',
    question:
      'Which radiobiological phenomenon explains why aerobic (well-oxygenated) tissues are significantly more radiosensitive to low-LET X-rays than hypoxic (oxygen-deprived) tissues?',
    options: [
      'Oxygen enhancement ratio (OER)',
      'Linear energy transfer (LET)',
      'Law of Bergonie and Tribondeau',
      'Target theory',
    ],
    correctAnswer: 'Oxygen enhancement ratio (OER)',
    explanation:
      "The Oxygen Enhancement Ratio (OER) describes how dissolved molecular oxygen reacts with radiation-induced free radicals to form organic peroxides (RO₂•), permanently 'fixing' chemical damage to DNA.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q029',
    questionNumber: 29,
    category: 'Safety',
    subcategory: 'Radiobiology',
    question:
      'During which phase of the eukaryotic cell cycle are mammalian cells generally most radiosensitive to ionizing radiation?',
    options: [
      'Mitosis (M) and late G₂ phases',
      'Late synthesis (S) phase',
      'Early G₁ phase',
      'Quiescent (G₀) phase',
    ],
    correctAnswer: 'Mitosis (M) and late G₂ phases',
    explanation:
      'Cells are most radiosensitive during Mitosis (M) and late G₂ when chromosomes are condensed and repair mechanisms have minimal time before division, and most radioresistant during late S phase due to homologous repair enzymes.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q030',
    questionNumber: 30,
    category: 'Safety',
    subcategory: 'Radiobiology',
    question:
      'Which of the following radiation-induced conditions is classified as a stochastic (probabilistic) effect rather than a deterministic (tissue reaction) effect?',
    options: [
      'Radiation-induced thyroid carcinoma',
      'Radiation-induced skin erythema',
      'Posterior subcapsular lens cataracts',
      'Temporary male sterility',
    ],
    correctAnswer: 'Radiation-induced thyroid carcinoma',
    explanation:
      'Stochastic effects (such as radiation-induced carcinogenesis and heritable genetic mutations) have no threshold dose; their probability of occurrence increases with dose, while their severity is independent of dose.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q031',
    questionNumber: 31,
    category: 'Safety',
    subcategory: 'Radiation Protection Principles',
    question:
      'During a mobile radiographic exposure where no structural shield is available, where should the technologist stand to minimize exposure from patient scatter?',
    options: [
      'At a 90° angle to the primary beam at least 2 m (6 ft) from the patient',
      'Directly behind the X-ray tube collimator at 0.5 m from the patient',
      'At a 180° angle behind the image receptor at 1 m distance',
      "Directly beside the patient's head at a 30° angle to the central ray",
    ],
    correctAnswer: 'At a 90° angle to the primary beam at least 2 m (6 ft) from the patient',
    explanation:
      'Scatter radiation intensity is lowest at a 90° angle relative to the primary X-ray beam, and standing at least 2 m (6 ft) away utilizes the inverse square law to drastically reduce occupational exposure.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q032',
    questionNumber: 32,
    category: 'Safety',
    subcategory: 'Protective Apparel & Shielding',
    question:
      'What is the minimum required lead equivalence for protective aprons and thyroid shields used during fluoroscopic procedures operating above 100 kVp?',
    options: [
      '0.5 mm lead equivalence',
      '0.25 mm lead equivalence',
      '1.5 mm lead equivalence',
      '2.5 mm lead equivalence',
    ],
    correctAnswer: '0.5 mm lead equivalence',
    explanation:
      'Per NCRP Report No. 102, protective aprons and thyroid collars worn during fluoroscopy at or above 100 kVp must provide at least 0.5 mm lead (Pb) equivalence (whereas 0.25 mm is the minimum below 100 kVp).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q033',
    questionNumber: 33,
    category: 'Safety',
    subcategory: 'Structural Shielding',
    question:
      'A primary protective barrier in a radiographic room wall must extend to what minimum height from the floor, and what is its standard lead thickness?',
    options: [
      '2.1 m (7 ft) high with 1.5 mm (1/16 in) lead thickness',
      '1.2 m (4 ft) high with 0.8 mm (1/32 in) lead thickness',
      '3.0 m (10 ft) high with 0.25 mm lead thickness',
      '1.5 m (5 ft) high with 2.5 mm aluminum thickness',
    ],
    correctAnswer: '2.1 m (7 ft) high with 1.5 mm (1/16 in) lead thickness',
    explanation:
      'Primary barriers intercept the useful primary beam; they must extend from the floor to at least 2.1 m (7 ft) high and typically contain 1.5 mm (1/16 in) of lead (secondary barriers use 0.8 mm or 1/32 in lead).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q034',
    questionNumber: 34,
    category: 'Safety',
    subcategory: 'Structural Shielding',
    question:
      'Which occupancy factor (T) is used in structural shielding calculations for a fully occupied adjacent nursing station or receptionist desk?',
    options: ['1', '1/4', '1/16', '1/40'],
    correctAnswer: '1',
    explanation:
      'Areas continuously occupied by the same individuals (control booths, offices, nursing stations, reception desks) are assigned an occupancy factor (T) of 1 (full occupancy).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q035',
    questionNumber: 35,
    category: 'Safety',
    subcategory: 'Equipment Radiation Safety',
    question:
      'What is the maximum allowable leakage radiation rate from a diagnostic X-ray tube housing measured at a distance of 1 m from the source when operating at maximum rated kVp and continuous mA?',
    options: [
      '1 mGya/hr (100 mR/hr)',
      '10 mGya/hr (1000 mR/hr)',
      '88 mGya/min (10 R/min)',
      '0.05 mGya/hr (5 mR/hr)',
    ],
    correctAnswer: '1 mGya/hr (100 mR/hr)',
    explanation:
      'Federal FDA performance standards restrict diagnostic X-ray tube housing leakage radiation to no more than 1 mGya/hr (100 mR/hr) at 1 m from the source.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q036',
    questionNumber: 36,
    category: 'Safety',
    subcategory: 'Fluoroscopy Radiation Safety',
    question:
      'For a standard C-arm or stationary fluoroscopic unit operating without high-level control (HLC) mode, what is the maximum federal entrance skin air kerma rate permitted at the patient entrance reference point?',
    options: [
      '88 mGya/min (10 R/min)',
      '176 mGya/min (20 R/min)',
      '44 mGya/min (5 R/min)',
      '1 mGya/min (0.1 R/min)',
    ],
    correctAnswer: '88 mGya/min (10 R/min)',
    explanation:
      'Under FDA regulations, routine fluoroscopic units without high-level control (HLC) cannot exceed an entrance air kerma rate of 88 mGya/min (10 R/min). Units with HLC can reach 176 mGya/min (20 R/min) when HLC is actively engaged.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q037',
    questionNumber: 37,
    category: 'Safety',
    subcategory: 'Personnel Monitoring',
    question:
      'Which personnel radiation monitoring device uses aluminum oxide (Al₂O₃) crystals stimulated by a green laser to emit blue light proportional to radiation exposure, and can be re-read multiple times?',
    options: [
      'Optically stimulated luminescence (OSL) dosimeter',
      'Thermoluminescent dosimeter (TLD)',
      'Pocket ionization chamber',
      'Geiger-Müller survey meter',
    ],
    correctAnswer: 'Optically stimulated luminescence (OSL) dosimeter',
    explanation:
      'OSL dosimeters (e.g., Landauer Luxel+) utilize carbon-doped aluminum oxide (Al₂O₃:C) stimulated by a pulsed green laser. Because only a fraction of trapped electrons are released during readout, OSL badges can be re-analyzed for verification.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q038',
    questionNumber: 38,
    category: 'Safety',
    subcategory: 'Beam Filtration & Patient Dose',
    question:
      'According to federal regulations, what is the minimum total filtration (inherent plus added) required for diagnostic radiographic X-ray equipment operating above 70 kVp?',
    options: [
      '2.5 mm aluminum equivalent',
      '1.5 mm aluminum equivalent',
      '0.5 mm aluminum equivalent',
      '5.0 mm aluminum equivalent',
    ],
    correctAnswer: '2.5 mm aluminum equivalent',
    explanation:
      'Diagnostic X-ray tubes operating above 70 kVp must have at least 2.5 mm aluminum (Al) equivalent total filtration to absorb low-energy photons that would otherwise increase patient skin dose without contributing to the image.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q039',
    questionNumber: 39,
    category: 'Safety',
    subcategory: 'Fluoroscopy Radiation Safety',
    question:
      'What is the minimum permitted source-to-skin distance (SSD) for stationary fluoroscopes and mobile C-arm fluoroscopes, respectively?',
    options: [
      '38 cm (15 in) for stationary units; 30 cm (12 in) for mobile C-arms',
      '30 cm (12 in) for stationary units; 38 cm (15 in) for mobile C-arms',
      '100 cm (40 in) for stationary units; 72 cm (28 in) for mobile C-arms',
      '20 cm (8 in) for stationary units; 15 cm (6 in) for mobile C-arms',
    ],
    correctAnswer: '38 cm (15 in) for stationary units; 30 cm (12 in) for mobile C-arms',
    explanation:
      'To prevent excessive entrance skin dose due to beam divergence close to the X-ray focal spot, federal standards mandate a minimum SSD of 38 cm (15 in) for stationary fluoroscopes and 30 cm (12 in) for mobile C-arm units.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q040',
    questionNumber: 40,
    category: 'Safety',
    subcategory: 'Fluoroscopy Radiation Safety',
    question:
      'During a fluoroscopic procedure using an image intensifier, how does switching from the 23 cm (9 in) normal mode to the 15 cm (6 in) magnification mode affect patient radiation dose?',
    options: [
      'Patient dose increases because automatic brightness control increases mA/kVp to compensate for reduced minification gain.',
      'Patient dose decreases by 50% because the collimated field of view is smaller.',
      'Patient dose remains completely unchanged because flux gain compensates automatically.',
      'Patient dose drops to zero during electronic magnification.',
    ],
    correctAnswer:
      'Patient dose increases because automatic brightness control increases mA/kVp to compensate for reduced minification gain.',
    explanation:
      'In magnification mode, a smaller input phosphor area is projected onto the same output phosphor, reducing minification gain. Automatic brightness control (ABC) boosts tube current (mA) or kVp to maintain image brightness, increasing patient dose.',
    active: true,
    source: 'ARRT Baseline',
  },

  // ==========================================================================
  // IMAGE PRODUCTION (41–60 Baseline)
  // ==========================================================================
  {
    id: 'ARRT-Q041',
    questionNumber: 41,
    category: 'Image Production',
    subcategory: 'X-Ray Tube Components',
    question:
      'In a radiographic X-ray tube, why is the target disk constructed primarily of a tungsten-rhenium alloy rather than pure tungsten?',
    options: [
      'Rhenium prevents surface crazing and thermal cracking during repeated high-heat exposures.',
      'Rhenium lowers the melting point to allow faster cooling between exposures.',
      'Rhenium increases the atomic number to 92 for higher bremsstrahlung efficiency.',
      'Rhenium eliminates off-focus radiation completely.',
    ],
    correctAnswer: 'Rhenium prevents surface crazing and thermal cracking during repeated high-heat exposures.',
    explanation:
      "Adding 5% to 10% rhenium to the tungsten target increases ductility and resists thermal stress cracking (crazing/pitting) on the focal track, preserving consistent X-ray output over the tube's lifespan.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q042',
    questionNumber: 42,
    category: 'Image Production',
    subcategory: 'X-Ray Tube Geometry',
    question:
      'According to the line-focus principle, if an X-ray tube has an actual focal spot length of 2.0 mm and an anode target angle of 12°, how does the effective focal spot compare to the actual focal spot?',
    options: [
      'The effective focal spot is smaller than the actual focal spot (2.0 mm × sin 12° ≈ 0.42 mm).',
      'The effective focal spot is larger than the actual focal spot (2.0 mm / sin 12° ≈ 9.6 mm).',
      'The effective focal spot is identical to the actual focal spot (2.0 mm).',
      'The effective focal spot becomes zero at angles below 15°.',
    ],
    correctAnswer: 'The effective focal spot is smaller than the actual focal spot (2.0 mm × sin 12° ≈ 0.42 mm).',
    explanation:
      'The line-focus principle angles the target face so a large actual focal track (for heat dissipation) projects as a much smaller effective focal spot (Effective = Actual × sin θ) toward the image receptor, improving spatial resolution.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q043',
    questionNumber: 43,
    category: 'Image Production',
    subcategory: 'Anode Heel Effect',
    question:
      'How should a technologist position a patient for an anteroposterior (AP) thoracic spine radiograph to take advantage of the anode heel effect?',
    options: [
      "Place the patient's head under the anode end and the pelvis/abdomen under the cathode end.",
      "Place the patient's head under the cathode end and the pelvis/abdomen under the anode end.",
      'Position the tube perpendicular to the long axis of the spine with the anode to the left.',
      'Use a 45° tube angulation toward the anode.',
    ],
    correctAnswer: "Place the patient's head under the anode end and the pelvis/abdomen under the cathode end.",
    explanation:
      'Due to self-absorption within the angled anode target, X-ray beam intensity is higher on the cathode side and lower on the anode side. Placing the thicker lower thoracic/upper abdominal region under the cathode end produces more uniform receptor exposure.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q044',
    questionNumber: 44,
    category: 'Image Production',
    subcategory: 'X-Ray Generators',
    question:
      'Which type of high-voltage X-ray generator produces nearly constant potential with less than 1% voltage ripple and yields the highest average photon energy and X-ray quantity per mAs?',
    options: [
      'High-frequency generator',
      'Three-phase, 6-pulse generator',
      'Single-phase, full-wave rectified generator',
      'Single-phase, half-wave rectified generator',
    ],
    correctAnswer: 'High-frequency generator',
    explanation:
      'High-frequency generators invert DC into high-frequency AC (>1000 Hz) before stepping up and rectifying the voltage, resulting in <1% ripple, superior beam quality/quantity, and lower patient skin dose.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q045',
    questionNumber: 45,
    category: 'Image Production',
    subcategory: 'Automatic Exposure Control (AEC)',
    question:
      'When performing an upright chest radiograph using automatic exposure control (AEC), the technologist accidentally selects the center ionization chamber instead of the two outer chambers. What radiographic error will result?',
    options: [
      'Severe overexposure of the lungs because the detector senses dense mediastinal/spinal tissue.',
      'Severe underexposure of the lungs because the air-filled trachea terminates the exposure prematurely.',
      'Grid cutoff along the lateral chest margins.',
      'Loss of contrast in the cardiac silhouette without changing lung exposure.',
    ],
    correctAnswer: 'Severe overexposure of the lungs because the detector senses dense mediastinal/spinal tissue.',
    explanation:
      'The center AEC cell sits behind the dense thoracic spine and mediastinum. It requires far more radiation to reach the preset termination charge, severely overexposing the radiolucent lung fields.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q046',
    questionNumber: 46,
    category: 'Image Production',
    subcategory: 'Automatic Exposure Control (AEC)',
    question:
      'A technologist sets the backup timer on an automatic exposure control (AEC) console for an abdominal radiograph. According to regulatory and clinical standards, what is the maximum allowable backup mAs (or equivalent time) for a single AEC exposure?',
    options: [
      '600 mAs (or 150% to 200% of expected manual mAs)',
      '50 mAs (or 50% of expected manual mAs)',
      '1500 mAs (or 500% of expected manual mAs)',
      '10 mAs regardless of patient habitus',
    ],
    correctAnswer: '600 mAs (or 150% to 200% of expected manual mAs)',
    explanation:
      'Federal regulations cap the maximum AEC backup timer at 600 mAs (for exposures ≥ 50 kVp) to protect both the patient from excessive radiation and the X-ray tube from thermal overload if an AEC cell fails or is misaligned.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q047',
    questionNumber: 47,
    category: 'Image Production',
    subcategory: 'Scatter Control & Grids',
    question:
      'A grid has lead strips that are 2.4 mm high and spaced 0.3 mm apart. What is the grid ratio, and how should mAs be adjusted when switching from a non-grid technique to this grid?',
    options: [
      '8:1 grid ratio; multiply non-grid mAs by approximately 4',
      '12:1 grid ratio; multiply non-grid mAs by approximately 2',
      '6:1 grid ratio; divide non-grid mAs by 3',
      '16:1 grid ratio; keep mAs unchanged',
    ],
    correctAnswer: '8:1 grid ratio; multiply non-grid mAs by approximately 4',
    explanation:
      'Grid ratio is defined as the height of the lead strips divided by the width of the interspace material (h / D = 2.4 mm / 0.3 mm = 8:1). An 8:1 grid has a Bucky factor of roughly 4, requiring a 4× increase in mAs.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q048',
    questionNumber: 48,
    category: 'Image Production',
    subcategory: 'Exposure Calculations',
    question:
      'If a technologist takes a radiographic exposure at 100 cm SID using 20 mAs and subsequently repeats the projection at 150 cm SID, what new mAs is required to maintain identical receptor exposure?',
    options: ['45 mAs', '30 mAs', '9 mAs', '60 mAs'],
    correctAnswer: '45 mAs',
    explanation:
      'Using the direct square law (mAs₂ / mAs₁ = SID₂² / SID₁²): mAs₂ = 20 × (150 / 100)² = 20 × 1.5² = 20 × 2.25 = 45 mAs.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q049',
    questionNumber: 49,
    category: 'Image Production',
    subcategory: 'Digital Image Acquisition',
    question:
      'In digital radiography, which physical detector component converts absorbed X-ray photons into visible light before photodiode conversion in an indirect-conversion flat-panel detector?',
    options: [
      'Cesium iodide (CsI) or gadolinium oxysulfide (Gd₂O₂S) scintillator',
      'Amorphous selenium (a-Se) photoconductor',
      'Barium fluorohalide photostimulable phosphor',
      'Thin-film transistor (TFT) switching capacitor',
    ],
    correctAnswer: 'Cesium iodide (CsI) or gadolinium oxysulfide (Gd₂O₂S) scintillator',
    explanation:
      'Indirect-conversion flat-panel detectors use a scintillator layer (structured CsI needles or unstructured Gd₂O₂S) to convert X-rays into light photons, which amorphous silicon photodiodes then convert into electrical charge. Direct detectors use amorphous selenium (a-Se) without light conversion.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q050',
    questionNumber: 50,
    category: 'Image Production',
    subcategory: 'Digital Image Characteristics',
    question:
      'How does pixel pitch affect spatial resolution and spatial frequency in a digital flat-panel detector?',
    options: [
      'A smaller pixel pitch increases spatial resolution and raises the Nyquist frequency.',
      'A larger pixel pitch increases spatial resolution and lowers quantum mottle.',
      'Pixel pitch has no relationship to spatial resolution; only monitor brightness matters.',
      'A smaller pixel pitch decreases spatial resolution due to increased geometric unsharpness.',
    ],
    correctAnswer: 'A smaller pixel pitch increases spatial resolution and raises the Nyquist frequency.',
    explanation:
      'Pixel pitch is the center-to-center distance between adjacent detector elements (DELs). A smaller pixel pitch allows finer sampling of anatomical details, increasing spatial resolution and raising the Nyquist limit (fN = 1 / [2 × pitch]).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q051',
    questionNumber: 51,
    category: 'Image Production',
    subcategory: 'Digital Image Characteristics',
    question: 'What does Detective Quantum Efficiency (DQE) measure in a digital radiographic detector?',
    options: [
      'The efficiency with which a detector converts incident X-ray photons into a useful image signal relative to noise',
      'The total number of gray shades stored per pixel bit depth',
      'The geometric magnification factor produced by a 100 cm SID',
      'The maximum heat units stored in the X-ray tube anode',
    ],
    correctAnswer:
      'The efficiency with which a detector converts incident X-ray photons into a useful image signal relative to noise',
    explanation:
      'Detective Quantum Efficiency (DQE = SNR_out² / SNR_in²) quantifies how effectively an imaging system captures incident X-ray quanta and preserves signal-to-noise ratio; higher DQE allows lower patient dose.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q052',
    questionNumber: 52,
    category: 'Image Production',
    subcategory: 'Digital Post-Processing',
    question:
      'In digital image post-processing, what is the effect of narrowing the Window Width (WW) on the displayed radiograph?',
    options: [
      'Increases display contrast (higher contrast scale) with fewer visible shades of gray',
      'Decreases display contrast (longer gray scale) with more visible shades of gray',
      'Increases overall image brightness without altering contrast',
      'Reduces quantum mottle by averaging adjacent pixels',
    ],
    correctAnswer: 'Increases display contrast (higher contrast scale) with fewer visible shades of gray',
    explanation:
      'Window Width controls display contrast: narrowing WW compresses the range of pixel values mapped from black to white, producing higher contrast (short gray scale), whereas Window Level controls image brightness.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q053',
    questionNumber: 53,
    category: 'Image Production',
    subcategory: 'Digital Artifacts & Troubleshooting',
    question:
      'A technologist notices a sharp vertical line of white pixels running completely down the center of every radiograph taken on a wireless flat-panel DR detector. What is the most likely cause of this artifact?',
    options: [
      'A defective data readout line or column failure in the TFT array',
      'Insufficient mAs causing quantum mottle',
      'Patient motion during the exposure',
      'Backscatter radiation from a wall behind the detector',
    ],
    correctAnswer: 'A defective data readout line or column failure in the TFT array',
    explanation:
      'A persistent, ruler-straight single-pixel line across every image indicates a failed gate or data readout line in the thin-film transistor (TFT) matrix of the flat-panel detector, requiring calibration mapping or detector service.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q054',
    questionNumber: 54,
    category: 'Image Production',
    subcategory: 'Digital Artifacts & Troubleshooting',
    question:
      "Which digital imaging artifact occurs when an anatomical structure containing periodic high spatial frequencies (such as a stationary grid's lead strips) is sampled at a frequency lower than twice its spatial frequency?",
    options: [
      'Aliasing (Moiré pattern)',
      'CR ghosting artifact',
      'Edge enhancement halo',
      'Saturation artifact',
    ],
    correctAnswer: 'Aliasing (Moiré pattern)',
    explanation:
      "When a periodic grid frequency exceeds the detector's Nyquist frequency (undersampling), the high-frequency signal wraps around into a low-frequency wavy interference pattern known as aliasing or the Moiré effect.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q055',
    questionNumber: 55,
    category: 'Image Production',
    subcategory: 'Quality Control & Assurance',
    question:
      'During a quality control test of a radiographic X-ray generator, four consecutive exposures are made at identical settings (80 kVp, 20 mAs), yielding exposure readings of 1.40 mGy, 1.42 mGy, 1.39 mGy, and 1.41 mGy. Which quality control parameter is being evaluated, and what is the maximum allowable variance?',
    options: [
      'Exposure reproducibility; coefficient of variation must not exceed 0.05 (5%)',
      'Exposure linearity; adjacent mA stations must agree within 10%',
      'kVp accuracy; measured peak kilovoltage must be within ±5%',
      'Beam quality; half-value layer must exceed 2.5 mm Al',
    ],
    correctAnswer: 'Exposure reproducibility; coefficient of variation must not exceed 0.05 (5%)',
    explanation:
      'Repeating exposures at identical technical factors tests exposure reproducibility. Regulatory standards require the coefficient of variation (CV = SD / Mean) across consecutive exposures to be ≤ 0.05 (5%).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q056',
    questionNumber: 56,
    category: 'Image Production',
    subcategory: 'Quality Control & Assurance',
    question:
      'In a quality control check of collimator light-field and X-ray beam alignment at a 100 cm SID, what is the maximum allowable total misalignment along either the length or width axis?',
    options: ['2 cm (2% of the SID)', '5 cm (5% of the SID)', '10 cm (10% of the SID)', '0.1 cm (0.1% of the SID)'],
    correctAnswer: '2 cm (2% of the SID)',
    explanation:
      'Federal quality assurance standards stipulate that the sum of the misalignments between the visual light field and the actual X-ray field along either the length or width dimension cannot exceed 2% of the SID (2 cm at 100 cm SID).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q057',
    questionNumber: 57,
    category: 'Image Production',
    subcategory: 'Quality Control & Assurance',
    question:
      'Which quality control test is used to evaluate focal spot size and monitor focal spot blooming or degradation over the life of an X-ray tube?',
    options: [
      'Star test pattern, slit camera, or pinhole camera',
      'Wisconsin kVp test cassette',
      'Aluminum step-wedge penetrometer',
      'Spinning top test tool',
    ],
    correctAnswer: 'Star test pattern, slit camera, or pinhole camera',
    explanation:
      'Focal spot dimensions and spatial resolution limits are measured using a pinhole camera, slit camera, or star resolution test pattern.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q058',
    questionNumber: 58,
    category: 'Image Production',
    subcategory: 'Quality Control & Assurance',
    question:
      'What is the purpose of measuring the Half-Value Layer (HVL) of a diagnostic X-ray beam during annual medical physics quality assurance?',
    options: [
      'To verify beam quality (penetrating ability) and confirm adequate total beam filtration',
      'To verify timer accuracy on single-phase generators',
      'To measure monitor luminance uniformity in reading rooms',
      'To calibrate the AEC density control buttons',
    ],
    correctAnswer: 'To verify beam quality (penetrating ability) and confirm adequate total beam filtration',
    explanation:
      'Half-Value Layer (HVL)—the thickness of aluminum required to reduce beam intensity to 50% of its initial value—is the standard metric of X-ray beam quality and indirectly verifies whether minimum filtration requirements are met.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q059',
    questionNumber: 59,
    category: 'Image Production',
    subcategory: 'Geometric Factors',
    question:
      'How does increasing the object-to-image receptor distance (OID) while keeping the source-to-image receptor distance (SID) constant affect radiographic magnification and spatial resolution?',
    options: [
      'Increases size magnification and increases geometric unsharpness (decreases spatial resolution)',
      'Decreases size magnification and increases spatial resolution',
      'Eliminates shape distortion while keeping magnification constant',
      'Has no effect on magnification or sharpness as long as focal spot size is small',
    ],
    correctAnswer: 'Increases size magnification and increases geometric unsharpness (decreases spatial resolution)',
    explanation:
      'Moving the anatomical part farther from the image receptor (increasing OID) increases beam divergence, resulting in greater size magnification (MF = SID / SOD) and increased penumbra (geometric unsharpness).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q060',
    questionNumber: 60,
    category: 'Image Production',
    subcategory: 'Exposure Indicators',
    question:
      'In digital radiography, what does the Deviation Index (DI) represent according to the IEC standardized exposure indicator scale?',
    options: [
      'A logarithmic comparison of the actual exposure index (EI) to the target exposure index (EIT), where 0.0 indicates exact target exposure',
      'A linear measurement of patient entrance skin dose in milligrays',
      'The percentage of dead pixels present on the detector matrix',
      'The ratio of grid strips per centimeter to grid ratio',
    ],
    correctAnswer:
      'A logarithmic comparison of the actual exposure index (EI) to the target exposure index (EIT), where 0.0 indicates exact target exposure',
    explanation:
      'Deviation Index (DI = 10 × log₁₀(EI / EIT)) indicates how closely receptor exposure matches the target value: DI = 0.0 is exact target exposure, +1.0 is +25% overexposure, +3.0 is double exposure, and −3.0 is half exposure.',
    active: true,
    source: 'ARRT Baseline',
  },

  // ==========================================================================
  // PROCEDURES (61–100 Baseline)
  // ==========================================================================
  {
    id: 'ARRT-Q061',
    questionNumber: 61,
    category: 'Procedures',
    subcategory: 'Head Procedures',
    question:
      'When performing an anteroposterior (AP) axial Towne projection of the skull, which central ray angulation is required if the orbitomeatal line (OML) is placed perpendicular to the image receptor?',
    options: ['30° caudad', '37° caudad', '15° cephalad', '25° cephalad'],
    correctAnswer: '30° caudad',
    explanation:
      'For an AP axial Towne projection of the cranium, the central ray is angled 30° caudad when the OML is perpendicular to the IR (or 37° caudad when the infraorbitomeatal line [IOML] is perpendicular) to project the dorsum sellae into the foramen magnum.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q062',
    questionNumber: 62,
    category: 'Procedures',
    subcategory: 'Head Procedures',
    question:
      'In a posteroanterior (PA) axial Caldwell projection of the cranium with the OML perpendicular to the IR and a 15° caudad central ray, where should the petrous ridges be projected on a properly positioned radiograph?',
    options: [
      'In the lower third of the orbits',
      'Completely filling the orbits',
      'Below the maxillary sinuses',
      'Superior to the supraorbital margins',
    ],
    correctAnswer: 'In the lower third of the orbits',
    explanation:
      'A 15° caudad central ray with the OML perpendicular projects the dense petrous pyramids into the lower third of the orbits, clearly demonstrating the frontal bone, crista galli, and orbital rims.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q063',
    questionNumber: 63,
    category: 'Procedures',
    subcategory: 'Head Procedures',
    question:
      'Which radiographic projection best demonstrates bilateral zygomatic arches free of superimposition from the cranial vault and mandible?',
    options: [
      'Submentovertex (SMV) projection with the IOML parallel to the IR',
      'PA axial Caldwell projection with 15° caudad CR',
      'Lateral projection of the facial bones with perpendicular CR',
      'AP axial Towne projection with 30° caudad CR',
    ],
    correctAnswer: 'Submentovertex (SMV) projection with the IOML parallel to the IR',
    explanation:
      'The submentovertex (SMV) projection (jug-handle view) places the IOML parallel to the IR and directs the CR perpendicular to the IOML, projecting both zygomatic arches laterally free of superimposition.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q064',
    questionNumber: 64,
    category: 'Procedures',
    subcategory: 'Head Procedures',
    question:
      'When performing a lateral projection of the paranasal sinuses, why must the examination be performed with the patient upright and a horizontal X-ray beam?',
    options: [
      'To demonstrate air-fluid levels within the sphenoid, frontal, maxillary, and ethmoid sinuses',
      'To reduce OID between the sella turcica and the image receptor',
      'To prevent rotation of the mandibular rami',
      'To superimpose the mastoid air cells over the petrous ridges',
    ],
    correctAnswer: 'To demonstrate air-fluid levels within the sphenoid, frontal, maxillary, and ethmoid sinuses',
    explanation:
      'Sinus radiography requires an upright patient position and horizontal central ray so fluid (mucus, pus, or blood) settles gravitationally, producing distinct horizontal air-fluid levels indicative of sinusitis or facial fracture.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q065',
    questionNumber: 65,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'Which anatomical structures are best demonstrated in the open-mouth AP projection of the cervical spine?',
    options: [
      'Odontoid process (dens), lateral masses of C1, and the atlantoaxial (C1–C2) joint',
      'C5–C7 intervertebral disk spaces and spinous processes',
      'Right and left cervical intervertebral foramina',
      'Uncinate processes of the lower cervical vertebrae',
    ],
    correctAnswer: 'Odontoid process (dens), lateral masses of C1, and the atlantoaxial (C1–C2) joint',
    explanation:
      'Aligning the lower margin of the upper incisors with the mastoid tips projects the open mouth directly over C1 and C2, demonstrating the odontoid process (dens), lateral masses of the atlas, and C1–C2 zygapophyseal articulations.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q066',
    questionNumber: 66,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'When performing an anterior oblique (RAO or LAO) projection of the cervical spine with a 15° caudad central ray, which intervertebral foramina are demonstrated?',
    options: [
      'The intervertebral foramina closest to the image receptor (downside)',
      'The intervertebral foramina farthest from the image receptor (upside)',
      'Both right and left intervertebral foramina simultaneously',
      'Only the C1–C2 atlantoaxial articulations',
    ],
    correctAnswer: 'The intervertebral foramina closest to the image receptor (downside)',
    explanation:
      'Anterior obliques (RAO/LAO) of the cervical spine require a 15° caudad angle and demonstrate the downside intervertebral foramina (closest to the IR), whereas posterior obliques (RPO/LPO) use a 15° cephalad angle and show the upside foramina.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q067',
    questionNumber: 67,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      "In a 45° posterior oblique (RPO or LPO) projection of the lumbar spine, which anatomical structure forms the 'neck' of the classic 'Scottie dog' appearance?",
    options: ['Pars interarticularis', 'Pedicle', 'Transverse process', 'Superior articular process'],
    correctAnswer: 'Pars interarticularis',
    explanation:
      "In lumbar obliques, the pars interarticularis forms the neck of the 'Scottie dog' (a defect here indicates spondylolysis). The transverse process is the nose, pedicle is the eye, superior articular process is the ear, and inferior articular process is the front leg.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q068',
    questionNumber: 68,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'Which lumbar spine oblique projection demonstrates the right zygapophyseal joints, and how much body rotation is generally required at the L3–L4 level?',
    options: [
      'RPO or LAO with 45° body rotation',
      'LPO or RAO with 45° body rotation',
      'RPO or LAO with 15° body rotation',
      'True lateral with 90° rotation',
    ],
    correctAnswer: 'RPO or LAO with 45° body rotation',
    explanation:
      'Posterior obliques demonstrate the downside zygapophyseal joints (RPO shows the right side), while anterior obliques demonstrate the upside joints (LAO shows the right side). Standard lumbar oblique rotation is 45° (30° for L5–S1, 50° for L1–L2).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q069',
    questionNumber: 69,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'When performing an AP axial projection of the sacrum versus an AP axial projection of the coccyx on a supine patient, how do the central ray angulations differ?',
    options: [
      '15° cephalad for the sacrum; 10° caudad for the coccyx',
      '10° caudad for the sacrum; 15° cephalad for the coccyx',
      '30° cephalad for the sacrum; perpendicular for the coccyx',
      'Both projections require a 15° caudad central ray',
    ],
    correctAnswer: '15° cephalad for the sacrum; 10° caudad for the coccyx',
    explanation:
      'Because the sacrum curves posteriorly, an AP sacral projection uses a 15° cephalad CR to project it perpendicular to the IR. Conversely, the coccyx curves anteriorly, requiring a 10° caudad CR to avoid foreshortening and superimposition over the symphysis pubis.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q070',
    questionNumber: 70,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      "How should the patient's lower extremities be positioned for an anteroposterior (AP) pelvis radiograph to place the femoral necks parallel to the image receptor?",
    options: [
      'Medially (internally) rotate the feet and lower limbs 15° to 20°',
      'Laterally (externally) rotate the feet and lower limbs 45°',
      'Flex both knees 90° with the plantar surfaces flat on the table',
      'Abduct both femurs 45° in the modified Cleaves position',
    ],
    correctAnswer: 'Medially (internally) rotate the feet and lower limbs 15° to 20°',
    explanation:
      'Because the femoral necks antevert anteriorly by 15° to 20°, internally rotating the lower limbs 15° to 20° brings the femoral necks parallel to the IR and places the lesser trochanters posteriorly (nearly hidden). Note: never internally rotate if a hip fracture is suspected.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q071',
    questionNumber: 71,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'A trauma patient arrives in the emergency department with suspected posterior acetabular rim fracture and posterior hip dislocation. Which specialized pelvic oblique projections are indicated?',
    options: [
      'Posterior oblique pelvis projections (Judet method) with 45° rotation',
      'AP axial outlet projection (Taylor method) with 20° to 35° cephalad CR',
      'AP axial inlet projection (Bridgeman method) with 40° caudad CR',
      'Bilateral frog-leg lateral projection (modified Cleaves method)',
    ],
    correctAnswer: 'Posterior oblique pelvis projections (Judet method) with 45° rotation',
    explanation:
      'The Judet method (45° RPO and LPO) specifically evaluates acetabular fractures: with the affected side down vs. up, one oblique demonstrates the posterior rim and anterior column, while the opposite oblique shows the anterior rim and posterior column.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q072',
    questionNumber: 72,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'When performing an axiolateral inferosuperior projection of the hip (Danelius-Miller method) on a trauma patient with a suspected left femoral neck fracture, how are the unaffected right leg and central ray positioned?',
    options: [
      'Elevate and flex the unaffected right leg out of the beam; direct the horizontal CR perpendicular to the left femoral neck.',
      'Cross the unaffected right leg over the left ankle; direct the CR 25° caudad.',
      'Abduct the injured left leg 45° and angle the CR 15° cephalad.',
      'Keep both legs extended flat and angle the CR 40° mediolaterally.',
    ],
    correctAnswer:
      'Elevate and flex the unaffected right leg out of the beam; direct the horizontal CR perpendicular to the left femoral neck.',
    explanation:
      'The trauma Danelius-Miller axiolateral projection keeps the injured limb stationary, elevates the unaffected leg out of the X-ray path, places the vertical grid IR parallel to the injured femoral neck, and directs the horizontal CR perpendicular to the femoral neck and IR.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q073',
    questionNumber: 73,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'In a standard posteroanterior (PA) chest radiograph, why is a 180 cm (72 in) source-to-image distance (SID) used instead of 100 cm (40 in)?',
    options: [
      'To minimize magnification of the heart and improve spatial resolution of lung markings',
      'To deliberately magnify the pulmonary hila for better vascular visualization',
      'To eliminate the need for breath-hold instructions',
      'To increase scatter radiation reaching the image receptor',
    ],
    correctAnswer: 'To minimize magnification of the heart and improve spatial resolution of lung markings',
    explanation:
      'Because the heart is an anterior structure and has inherent OID even in a PA projection, using a 180 cm (72 in) SID reduces beam divergence, yielding an accurate cardiothoracic ratio and sharper peripheral lung detail.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q074',
    questionNumber: 74,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'Which radiographic projection is specifically designed to demonstrate the pulmonary apices free of superimposition by the clavicles in a patient who cannot lean backward?',
    options: [
      'AP axial chest projection with a 15° to 20° cephalad central ray',
      'PA chest projection with a 15° caudad central ray',
      'Left lateral decubitus chest projection with horizontal beam',
      'RAO chest projection with 45° body rotation',
    ],
    correctAnswer: 'AP axial chest projection with a 15° to 20° cephalad central ray',
    explanation:
      'When a patient cannot assume the upright lordotic stance (leaning back 30°), a supine or upright AP chest with a 15° to 20° cephalad CR projects the clavicles superiorly above the lung apices.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q075',
    questionNumber: 75,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'A patient sustains blunt trauma to the left posterior lower ribs (ribs 8–10). Which combination of projections and breathing instructions best demonstrates this region?',
    options: [
      'AP and LPO projections taken below the diaphragm on full expiration',
      'PA and LAO projections taken above the diaphragm on full inspiration',
      'PA and RAO projections taken above the diaphragm on full inspiration',
      'AP and RPO projections taken below the diaphragm on full inspiration',
    ],
    correctAnswer: 'AP and LPO projections taken below the diaphragm on full expiration',
    explanation:
      'Lower ribs (ribs 8–12) lie beneath the diaphragm and are imaged on full expiration (which elevates the diaphragm) using higher kVp/mAs. For left posterior rib trauma, AP and LPO projections place the injured left posterior and axillary ribs closest to the IR (whereas anterior left rib trauma uses PA and RAO).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q076',
    questionNumber: 76,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'Why is the right anterior oblique (RAO) position preferred over the left anterior oblique (LAO) position for a standard oblique projection of the sternum?',
    options: [
      'RAO projects the sternum over the homogeneous density of the heart shadow rather than air-filled lung markings.',
      'RAO places the sternum farther from the image receptor to magnify trabeculae.',
      'LAO superimposes the sternum directly over the thoracic spine.',
      'RAO aligns the sternum with the right hemidiaphragm.',
    ],
    correctAnswer:
      'RAO projects the sternum over the homogeneous density of the heart shadow rather than air-filled lung markings.',
    explanation:
      'Rotating the patient 15° to 20° into the RAO position shifts the thoracic spine to the right and projects the sternum over the uniform soft-tissue density of the cardiac silhouette, preventing high-contrast lung markings from obscuring sternal fractures.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q077',
    questionNumber: 77,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'When performing an acute abdominal series on a patient who cannot stand upright, which projection is best substituted for the upright abdomen to detect small amounts of free intraperitoneal air (pneumoperitoneum)?',
    options: [
      'Left lateral decubitus abdomen using a horizontal X-ray beam',
      'Right lateral decubitus abdomen using a vertical X-ray beam',
      'Dorsal decubitus abdomen with knees flexed',
      'Supine KUB radiograph at 100 cm SID',
    ],
    correctAnswer: 'Left lateral decubitus abdomen using a horizontal X-ray beam',
    explanation:
      'In the left lateral decubitus position (left side down for 10–20 minutes), free intraperitoneal air rises to the highest point between the right lateral margin of the liver and the abdominal wall, avoiding confusion with the gastric air bubble on the left.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q078',
    questionNumber: 78,
    category: 'Procedures',
    subcategory: 'Digestive & Urinary Procedures',
    question:
      'During a double-contrast upper gastrointestinal (UGI) series, which projection places barium in the gastric fundus and air in the pylorus and duodenal bulb?',
    options: [
      'Left posterior oblique (LPO)',
      'Right anterior oblique (RAO)',
      'Prone PA projection',
      'Right lateral projection',
    ],
    correctAnswer: 'Left posterior oblique (LPO)',
    explanation:
      'Because the gastric fundus lies posteriorly and to the left, placing the patient in the LPO position allows heavy barium to pool in the fundus while gas rises anteriorly and to the right, providing double-contrast visualization of the antrum, pylorus, and duodenal C-loop.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q079',
    questionNumber: 79,
    category: 'Procedures',
    subcategory: 'Digestive & Urinary Procedures',
    question:
      'Which barium enema projection best opens and demonstrates the right colic (hepatic) flexure free of superimposition?',
    options: [
      'Right anterior oblique (RAO) or left posterior oblique (LPO)',
      'Left anterior oblique (LAO) or right posterior oblique (RPO)',
      'AP axial butterfly projection with 35° cephalad CR',
      'Ventral decubitus lateral rectum projection',
    ],
    correctAnswer: 'Right anterior oblique (RAO) or left posterior oblique (LPO)',
    explanation:
      'A 35° to 45° RAO or LPO projection opens the right colic (hepatic) flexure and ascending colon, whereas LAO or RPO opens the left colic (splenic) flexure and descending colon.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q080',
    questionNumber: 80,
    category: 'Procedures',
    subcategory: 'Digestive & Urinary Procedures',
    question:
      'During a retrograde cystogram or voiding cystourethrogram (VCUG) in an adult male, how is the patient positioned to demonstrate the prostatic, membranous, and spongy urethra without superimposition over the femurs?',
    options: [
      '35° to 40° right posterior oblique (RPO) with the right knee flexed and penis extended along the right thigh',
      'True lateral position with both knees flexed 90°',
      'Supine AP position with 25° cephalad central ray',
      'Prone PA position with 15° caudad central ray',
    ],
    correctAnswer:
      '35° to 40° right posterior oblique (RPO) with the right knee flexed and penis extended along the right thigh',
    explanation:
      'A 35° to 40° RPO (or LPO) position with the penis extended parallel to the soft tissues of the downside thigh projects the entire male urethra free of superimposition over the pubic bones and femurs.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q081',
    questionNumber: 81,
    category: 'Procedures',
    subcategory: 'Upper Extremity Procedures',
    question:
      'When performing a posteroanterior (PA) oblique projection of the hand, how much rotation is required, and how should the digits be positioned?',
    options: [
      'Rotate the hand 45° laterally (externally) with digits parallel to the IR using a radiolucent sponge.',
      'Rotate the hand 45° medially (internally) with fingertips resting on the IR.',
      'Place the hand in a true 90° lateral position with thumb superimposed over the index finger.',
      'Keep the palm flat on the IR and angle the central ray 45° medially.',
    ],
    correctAnswer:
      'Rotate the hand 45° laterally (externally) with digits parallel to the IR using a radiolucent sponge.',
    explanation:
      'A 45° lateral (external) rotation separates the metacarpal shafts without superimposition, and supporting the fingers on a 45° radiolucent step wedge keeps the phalanges parallel to the IR to open the interphalangeal joint spaces.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q082',
    questionNumber: 82,
    category: 'Procedures',
    subcategory: 'Upper Extremity Procedures',
    question:
      'Which specialized wrist projection opens the interspaces around the scaphoid bone and corrects its natural palmar foreshortening?',
    options: [
      'PA wrist with ulnar deviation (flexion) and optional 10° to 15° proximal central ray angle',
      'PA wrist with radial deviation (flexion) and perpendicular central ray',
      'Tangential carpal tunnel projection (Gaynor-Hart method)',
      'AP oblique wrist with 45° medial rotation',
    ],
    correctAnswer: 'PA wrist with ulnar deviation (flexion) and optional 10° to 15° proximal central ray angle',
    explanation:
      "Turning the hand toward the ulnar side (ulnar deviation) elongates the scaphoid and opens adjacent carpal interspaces; adding a 10° to 15° proximal (toward the elbow) CR angle places the beam perpendicular to the scaphoid's long axis.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q083',
    questionNumber: 83,
    category: 'Procedures',
    subcategory: 'Upper Extremity Procedures',
    question:
      'When performing an anteroposterior (AP) projection of the forearm, why must the hand be supinated (palm up) rather than pronated?',
    options: [
      'Supination places the radius and ulna parallel to each other without proximal crossover.',
      'Supination superimposes the radial head directly over the coronoid process.',
      'Pronation causes severe foreshortening of the distal carpal row.',
      'Supination brings the olecranon process into profile laterally.',
    ],
    correctAnswer: 'Supination places the radius and ulna parallel to each other without proximal crossover.',
    explanation:
      'Pronating the hand causes the radius to cross over the ulna proximally, obscuring bone detail; supinating the hand (palm up) aligns the humeral epicondyles parallel to the IR and separates the radius and ulna.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q084',
    questionNumber: 84,
    category: 'Procedures',
    subcategory: 'Upper Extremity Procedures',
    question:
      'In a true lateral projection of the elbow flexed 90°, how should the hand and wrist be positioned, and which three concentric arcs confirm proper positioning?',
    options: [
      'Hand in a true lateral (thumb-up) position; superimposition of the trochlear sulcus, capitulum, and medial trochlear ridge',
      'Hand pronated palm-down; wide separation of the humeral epicondyles',
      'Hand fully supinated; radial head projected posterior to the ulna',
      'Hand in 45° internal rotation; olecranon process projected into the coronoid fossa',
    ],
    correctAnswer:
      'Hand in a true lateral (thumb-up) position; superimposition of the trochlear sulcus, capitulum, and medial trochlear ridge',
    explanation:
      'Placing the hand in a true lateral (thumb-up) position prevents radial rotation and aligns the humeral epicondyles perpendicular to the IR, producing three concentric arcs (trochlear sulcus, outer capitulum/trochlea, and trochlear notch).',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q085',
    questionNumber: 85,
    category: 'Procedures',
    subcategory: 'Upper Extremity Procedures',
    question:
      'When performing an AP shoulder projection in external rotation versus internal rotation, which tubercle is projected in profile in each respective position?',
    options: [
      'Greater tubercle laterally in external rotation; lesser tubercle medially in internal rotation',
      'Lesser tubercle in external rotation; greater tubercle in internal rotation',
      'Both tubercles are projected laterally in neutral rotation',
      'Neither tubercle is visible in AP shoulder projections',
    ],
    correctAnswer: 'Greater tubercle laterally in external rotation; lesser tubercle medially in internal rotation',
    explanation:
      'External rotation (supinating the hand with epicondyles parallel to the IR) places the greater tubercle in profile laterally; internal rotation (epicondyles perpendicular to the IR) rotates the lesser tubercle into profile medially.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q086',
    questionNumber: 86,
    category: 'Procedures',
    subcategory: 'Upper Extremity Procedures',
    question:
      'Which trauma shoulder projection requires no arm rotation, places the affected anterior shoulder against the upright IR with 45° to 60° body rotation, and demonstrates the humeral head superimposed over the scapular Y?',
    options: [
      'PA oblique scapular Y projection',
      'Inferosuperior axial projection (Lawrence method)',
      'Transthoracic lateral projection (Lawrence method)',
      'AP axial clavicle projection',
    ],
    correctAnswer: 'PA oblique scapular Y projection',
    explanation:
      "The PA oblique scapular Y projection rotates the patient 45° to 60° into an anterior oblique so the scapular body is perpendicular to the IR; in a normal joint, the humeral head sits centered over the junction of the 'Y' (glenoid fossa).",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q087',
    questionNumber: 87,
    category: 'Procedures',
    subcategory: 'Lower Extremity Procedures',
    question:
      'How is the central ray directed for an anteroposterior (AP) axial projection of the foot, and what is the primary anatomical purpose of this angulation?',
    options: [
      '10° posteriorly (toward the heel) to open the tarsometatarsal and intertarsal joint spaces',
      '10° anteriorly (toward the toes) to foreshorten the metatarsal shafts',
      '25° medially to demonstrate the sinus tarsi',
      'Perpendicular to the IR to superimpose the cuneiforms',
    ],
    correctAnswer: '10° posteriorly (toward the heel) to open the tarsometatarsal and intertarsal joint spaces',
    explanation:
      'Because the longitudinal arch of the foot slopes downward from the midfoot to the toes, angling the CR 10° posteriorly (toward the calcaneus) directs the beam parallel to the tarsometatarsal and intertarsal joint spaces.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q088',
    questionNumber: 88,
    category: 'Procedures',
    subcategory: 'Lower Extremity Procedures',
    question:
      'When performing an AP oblique projection of the foot, which direction and angle of rotation best demonstrate the cuboid, lateral cuneiform, and third through fifth metatarsal bases free of superimposition?',
    options: [
      '30° to 40° medial (internal) rotation',
      '30° to 40° lateral (external) rotation',
      '15° medial rotation with 20° cephalad CR',
      '45° lateral rotation with plantar flexion',
    ],
    correctAnswer: '30° to 40° medial (internal) rotation',
    explanation:
      'Medially (internally) rotating the plantar surface of the foot 30° to 40° separates the lateral tarsals (cuboid, lateral cuneiform, navicular) and lateral metatarsal bases (3rd–5th), whereas lateral rotation demonstrates the 1st and 2nd metatarsals and medial cuneiform.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q089',
    questionNumber: 89,
    category: 'Procedures',
    subcategory: 'Lower Extremity Procedures',
    question:
      'How is the central ray directed for a plantodorsal (axial) projection of the calcaneus when the ankle is dorsiflexed so the plantar surface is perpendicular to the IR?',
    options: [
      '40° cephalad, entering the plantar surface at the base of the third metatarsal',
      '40° caudad, entering the posterior Achilles tendon',
      '15° medially, entering the lateral malleolus',
      'Perpendicular to the mid-calcaneus',
    ],
    correctAnswer: '40° cephalad, entering the plantar surface at the base of the third metatarsal',
    explanation:
      'In the supine plantodorsal axial calcaneus projection, the foot is dorsiflexed perpendicular to the IR and the CR is angled 40° cephalad, entering at the base of the third metatarsal to demonstrate the calcaneal tuberosity and sustentaculum tali.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q090',
    questionNumber: 90,
    category: 'Procedures',
    subcategory: 'Lower Extremity Procedures',
    question:
      'To properly demonstrate the ankle mortise (tibiofibular and tibiotalar joint spaces) in an AP mortise projection, how must the foot and lower leg be positioned?',
    options: [
      'Internally (medially) rotate the entire leg and foot 15° to 20° until the intermalleolar line is parallel to the IR.',
      'Externally (laterally) rotate the foot 45° with the ankle plantar-flexed.',
      'Keep the foot strictly vertical with 0° rotation and angle the CR 25° laterally.',
      'Internally rotate the foot 45° to demonstrate the distal tibiofibular syndesmosis.',
    ],
    correctAnswer:
      'Internally (medially) rotate the entire leg and foot 15° to 20° until the intermalleolar line is parallel to the IR.',
    explanation:
      'Because the lateral malleolus sits slightly posterior to the medial malleolus, internally rotating the entire lower leg 15° to 20° places the intermalleolar plane parallel to the IR, opening the entire ankle mortise equally.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q091',
    questionNumber: 91,
    category: 'Procedures',
    subcategory: 'Lower Extremity Procedures',
    question:
      'In a true mediolateral projection of the knee, how much should the knee be flexed, and what central ray angle is typically required to compensate for the anatomical angle of the medial femoral condyle?',
    options: [
      'Flex the knee 20° to 30° and angle the central ray 5° to 7° cephalad.',
      'Flex the knee 90° and angle the central ray 15° caudad.',
      'Keep the knee fully extended (0°) with a perpendicular central ray.',
      'Flex the knee 45° and angle the central ray 10° laterally.',
    ],
    correctAnswer: 'Flex the knee 20° to 30° and angle the central ray 5° to 7° cephalad.',
    explanation:
      'Flexing the knee 20° to 30° relaxes the patellar tendon without pulling the patella into the intercondylar notch, while a 5° to 7° cephalad CR compensates for the slightly more distal medial femoral condyle so both condyles superimpose.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q092',
    questionNumber: 92,
    category: 'Procedures',
    subcategory: 'Lower Extremity Procedures',
    question:
      'Which knee projection specifically demonstrates the intercondylar fossa (notch) and tibial intercondylar eminence with the patient prone, knee flexed 40° to 50°, and central ray angled 40° to 50° caudad?',
    options: [
      'PA axial projection (Camp-Coventry method)',
      'Tangential sunrise projection (Settegast method)',
      'AP weight-bearing projection (Rosenberg method)',
      'AP oblique medial rotation projection',
    ],
    correctAnswer: 'PA axial projection (Camp-Coventry method)',
    explanation:
      'The Camp-Coventry method places the patient prone with the lower leg elevated 40° to 50° and directs the CR perpendicular to the lower leg (40° to 50° caudad) to open the intercondylar fossa.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q093',
    questionNumber: 93,
    category: 'Procedures',
    subcategory: 'Lower Extremity Procedures',
    question:
      'When performing a tangential projection of the patella (Merchant bilateral method), why is the central ray directed 30° caudad from the horizontal (parallel to the lower legs flexed 40°)?',
    options: [
      'To demonstrate the patellofemoral joint spaces and patellar subluxation without distorting the patella',
      'To superimpose the patella over the proximal fibular head',
      'To evaluate the posterior cruciate ligament attachment',
      'To minimize radiation exposure to the femoral diaphysis',
    ],
    correctAnswer: 'To demonstrate the patellofemoral joint spaces and patellar subluxation without distorting the patella',
    explanation:
      "The Merchant method places the supine patient's knees flexed 40° over the end of the table with the CR angled 30° caudad (perpendicular to the patellofemoral articulation), clearly displaying patellar tracking and sulcus angle.",
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q094',
    questionNumber: 94,
    category: 'Procedures',
    subcategory: 'Head Procedures',
    question:
      'In a parietoacanthial projection of the facial bones (Waters method), which cranial positioning line is placed perpendicular to the image receptor, and where are the petrous ridges projected?',
    options: [
      'Mentomeatal line (MML) perpendicular to the IR; petrous ridges projected immediately below the maxillary sinuses',
      'Orbitomeatal line (OML) perpendicular to the IR; petrous ridges in the lower third of the orbits',
      'Infraorbitomeatal line (IOML) parallel to the IR; petrous ridges superimposed on the ethmoid air cells',
      'Acanthiomeatal line (AML) perpendicular to the IR; petrous ridges within the frontal sinuses',
    ],
    correctAnswer:
      'Mentomeatal line (MML) perpendicular to the IR; petrous ridges projected immediately below the maxillary sinuses',
    explanation:
      'Extending the chin so the mentomeatal line (MML) is perpendicular to the IR (placing the OML at 37°) projects the dense petrous pyramids below the maxillary sinus floors, offering an unobstructed view of the maxillary sinuses and orbital floors.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q095',
    questionNumber: 95,
    category: 'Procedures',
    subcategory: 'Head Procedures',
    question:
      'When performing an axiolateral oblique projection of the mandible (ramus, body, or symphysis) on a tabletop, how is the central ray directed relative to the image receptor?',
    options: ['25° cephalad', '25° caudad', '15° posteriorly', 'Perpendicular to the IR with 45° skull rotation'],
    correctAnswer: '25° cephalad',
    explanation:
      'Angling the central ray 25° cephalad projects the upside mandibular ramus superiorly out of the way, clearly demonstrating the downside mandibular body, angle, or ramus depending on head rotation.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q096',
    questionNumber: 96,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'Which radiographic projection best demonstrates the left sacroiliac (SI) joint free of superimposition on a supine patient?',
    options: [
      '25° to 30° right posterior oblique (RPO)',
      '25° to 30° left posterior oblique (LPO)',
      '45° right anterior oblique (RAO)',
      'True left lateral projection',
    ],
    correctAnswer: '25° to 30° right posterior oblique (RPO)',
    explanation:
      'Because the sacroiliac joints angle posteriorly and laterally, a posterior oblique opens the joint farthest from the IR (upside). Thus, a 25° to 30° RPO opens the left SI joint, whereas an LPO opens the right SI joint.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q097',
    questionNumber: 97,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'When performing a lateral projection of the thoracic spine using a breathing technique (orthostatic breathing), what exposure time and breathing instruction are recommended to blur overlying lung markings and ribs?',
    options: [
      'Low mA with a long exposure time (2 to 3 seconds) while the patient breathes quietly and shallowly',
      'High mA with a very short exposure time (<0.05 seconds) on suspended deep inspiration',
      'Suspended forced expiration with a 30° cephalad central ray',
      'Rapid panting during a 0.1 second exposure',
    ],
    correctAnswer: 'Low mA with a long exposure time (2 to 3 seconds) while the patient breathes quietly and shallowly',
    explanation:
      'Combining a low mA with a long exposure time (2–3 seconds) during quiet shallow breathing creates intentional motion unsharpness of the moving ribs and pulmonary vascular markings while keeping the thoracic vertebral bodies sharp.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q098',
    questionNumber: 98,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'For a standard supine anteroposterior (AP) abdomen radiograph (KUB), where should the central ray be centered, and when should the exposure be made?',
    options: [
      'At the level of the iliac crests in the midsagittal plane, suspended at the end of expiration',
      'At the level of T7 in the midsagittal plane, suspended at the end of deep inspiration',
      '5 cm above the xiphoid process on shallow breathing',
      'At the level of the symphysis pubis on full inspiration',
    ],
    correctAnswer: 'At the level of the iliac crests in the midsagittal plane, suspended at the end of expiration',
    explanation:
      'Centering at the iliac crests (L4–L5) includes the symphysis pubis inferiorly and upper abdomen superiorly; exposing on suspended expiration relaxes the abdominal musculature and elevates the diaphragm so abdominal organs are not compressed.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q099',
    questionNumber: 99,
    category: 'Procedures',
    subcategory: 'Digestive & Urinary Procedures',
    question:
      'During a single-contrast esophagram on a patient with suspected dysphagia, why is the right anterior oblique (RAO) position (35° to 40°) routinely included?',
    options: [
      'It projects the barium-filled esophagus cleanly between the thoracic spine and the heart/descending aorta.',
      'It superimposes the esophagus directly over the thoracic vertebral bodies.',
      'It prevents barium from passing through the lower esophageal sphincter.',
      'It elongates the duodenal bulb in profile.',
    ],
    correctAnswer: 'It projects the barium-filled esophagus cleanly between the thoracic spine and the heart/descending aorta.',
    explanation:
      'A 35° to 40° RAO position shifts the thoracic vertebrae to the right and the heart to the left, opening a clear posterior mediastinal window for the entire esophagus.',
    active: true,
    source: 'ARRT Baseline',
  },
  {
    id: 'ARRT-Q100',
    questionNumber: 100,
    category: 'Procedures',
    subcategory: 'Upper Extremity Procedures',
    question:
      'When performing an AP axial projection of the clavicle on an upright patient, how is the central ray angled to project the clavicle above the scapula and ribs?',
    options: ['15° to 30° cephalad', '15° to 30° caudad', '45° medially', 'Perpendicular to the mid-clavicle'],
    correctAnswer: '15° to 30° cephalad',
    explanation:
      'An AP axial projection of the clavicle directs the CR 15° to 30° cephalad (using a steeper angle on thin patients and lesser angle on hypersthenic patients) to project the majority of the clavicle superiorly free of the scapula and upper ribs.',
    active: true,
    source: 'ARRT Baseline',
  },

  // ==========================================================================
  // CLINICAL EXPANSION (+20 High-Yield ARRT Radiography Questions: 101–120)
  // ==========================================================================
  {
    id: 'ARRT-Q101',
    questionNumber: 101,
    category: 'Patient Care',
    subcategory: 'Contrast Media & Pharmacology',
    question:
      'A patient taking metformin (Glucophage) for type 2 diabetes is scheduled for an intravenous iodinated contrast study. According to current ACR guidelines, when must metformin be temporarily discontinued at the time of the procedure?',
    options: [
      'When the patient has acute kidney injury (AKI) or an eGFR < 30 mL/min/1.73 m², holding for 48 hours until renal function is re-evaluated',
      'For every diabetic patient regardless of renal function, holding for 7 days before and after contrast',
      'Only if the patient is also allergic to penicillin',
      'Never; metformin is excreted exclusively by the liver and does not interact with renal clearance',
    ],
    correctAnswer:
      'When the patient has acute kidney injury (AKI) or an eGFR < 30 mL/min/1.73 m², holding for 48 hours until renal function is re-evaluated',
    explanation:
      'Metformin is renally cleared; if contrast-associated acute kidney injury occurs, metformin accumulation can rarely trigger lactic acidosis. Per ACR guidelines, patients with no AKI and eGFR ≥ 30 mL/min/1.73 m² do not need to stop metformin, whereas those with AKI or eGFR < 30 (or undergoing intra-arterial catheter studies) must withhold metformin for 48 hours and verify renal function before restarting.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q102',
    questionNumber: 102,
    category: 'Patient Care',
    subcategory: 'Ethics & Legal Issues',
    question:
      'Before an invasive fluoroscopic arthrogram requiring formal written informed consent, what is the radiologic technologist’s legal scope of practice regarding the consent process?',
    options: [
      'Verify the form is complete and witness the patient’s signature after the physician has explained the risks, benefits, and alternatives',
      'Explain all procedural risks and alternative treatments on behalf of the radiologist and obtain the signature independently',
      'Sign the consent form on the patient’s behalf if the patient appears anxious',
      'Proceed without signed consent as long as a verbal requisition exists in the RIS',
    ],
    correctAnswer:
      'Verify the form is complete and witness the patient’s signature after the physician has explained the risks, benefits, and alternatives',
    explanation:
      'Obtaining informed consent—explaining the procedure, material risks, benefits, and alternatives—is the legal responsibility of the performing physician. The technologist may witness the patient’s signature and confirm that consent is properly documented prior to beginning the procedure.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q103',
    questionNumber: 103,
    category: 'Patient Care',
    subcategory: 'Laboratory Values & Screening',
    question:
      'Which pair of laboratory values is most critical to review before administering intravenous iodinated contrast media and before performing an invasive fluoroscopic biopsy, respectively?',
    options: [
      'Serum creatinine / eGFR for IV contrast; PT / INR and platelet count for invasive biopsy',
      'Hemoglobin A1c for IV contrast; serum amylase for invasive biopsy',
      'Total bilirubin for IV contrast; serum sodium for invasive biopsy',
      'White blood cell count for IV contrast; serum calcium for invasive biopsy',
    ],
    correctAnswer: 'Serum creatinine / eGFR for IV contrast; PT / INR and platelet count for invasive biopsy',
    explanation:
      'Serum creatinine (normal ~0.6–1.3 mg/dL) and estimated glomerular filtration rate (eGFR, normal ≥ 60 mL/min/1.73 m²) evaluate renal function prior to IV iodinated contrast, whereas PT/INR and platelet counts assess coagulation status and bleeding risk before invasive procedures.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q104',
    questionNumber: 104,
    category: 'Patient Care',
    subcategory: 'Tubes, Drains & Lines',
    question:
      'On a portable AP chest radiograph obtained in the ICU to verify line and tube placement, what is the correct anatomic tip position for an endotracheal (ET) tube and a central venous catheter (CVC)?',
    options: [
      'ET tube tip 3 to 5 cm above the carina; CVC tip at the cavoatrial junction (lower superior vena cava)',
      'ET tube tip inside the right mainstem bronchus; CVC tip inside the right ventricle',
      'ET tube tip at the level of the vocal cords; CVC tip in the subclavian vein',
      'ET tube tip 1 cm below the carina; CVC tip in the inferior vena cava',
    ],
    correctAnswer: 'ET tube tip 3 to 5 cm above the carina; CVC tip at the cavoatrial junction (lower superior vena cava)',
    explanation:
      'An appropriately positioned ET tube terminates 3–5 cm above the tracheal bifurcation (carina) to avoid right mainstem intubation or accidental extubation. A CVC tip belongs in the distal SVC / cavoatrial junction to avoid cardiac arrhythmias or vessel perforation.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q105',
    questionNumber: 105,
    category: 'Patient Care',
    subcategory: 'Surgical Asepsis & Sterile Technique',
    question:
      'While assisting with a C-arm fluoroscopy procedure in the operating room, which rule of surgical asepsis must the radiologic technologist strictly observe around a sterile draped tray and scrubbed surgical team?',
    options: [
      'Consider the outer 1-inch (2.5 cm) border of any sterile drape unsterile and never turn your back on a sterile field',
      'Reach quickly over the sterile instrument table when adjusting the C-arm monitor',
      'Treat the back of a scrubbed surgeon’s gown and the area below waist level as sterile',
      'Reuse a sterile drape if only a small drop of sterile saline soaks through to the unsterile table beneath',
    ],
    correctAnswer:
      'Consider the outer 1-inch (2.5 cm) border of any sterile drape unsterile and never turn your back on a sterile field',
    explanation:
      'Core sterile technique rules: sterile gowns are sterile only from chest to waist in front and sleeves from elbows to cuffs; the 1-inch perimeter of drapes is unsterile; moisture strike-through contaminates a drape; and unsterile personnel must never reach across or turn their backs on a sterile field.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q106',
    questionNumber: 106,
    category: 'Safety',
    subcategory: 'Radiation Protection Calculations',
    question:
      'During a mobile radiographic exposure, the scatter air kerma measured at 100 cm from the patient is 4.0 mGy. Applying the inverse square law, what is the exposure if the technologist steps back to 200 cm from the patient?',
    options: ['1.0 mGy', '2.0 mGy', '0.5 mGy', '8.0 mGy'],
    correctAnswer: '1.0 mGy',
    explanation:
      'By the inverse square law (I₂ / I₁ = d₁² / d₂²), doubling the distance from 100 cm to 200 cm reduces radiation intensity to one-fourth: I₂ = 4.0 × (100 / 200)² = 4.0 × 0.25 = 1.0 mGy.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q107',
    questionNumber: 107,
    category: 'Safety',
    subcategory: 'Exposure Factors & Patient Dose',
    question:
      'A manual lumbar spine protocol uses 76 kVp and 40 mAs. If the technologist applies the 15% rule to increase kVp by 15% (to ~87 kVp) and halves the mAs to 20 mAs, how are receptor exposure and patient entrance skin dose affected?',
    options: [
      'Receptor exposure remains approximately constant while patient entrance skin dose decreases significantly',
      'Both receptor exposure and patient entrance skin dose double',
      'Receptor exposure drops by 50% while patient entrance skin dose remains unchanged',
      'Image contrast becomes markedly higher (short scale) with increased skin dose',
    ],
    correctAnswer:
      'Receptor exposure remains approximately constant while patient entrance skin dose decreases significantly',
    explanation:
      'Increasing kVp by 15% roughly doubles receptor exposure; halving mAs compensates to keep detector exposure constant while substantially lowering entrance skin dose because a more penetrating beam requires half the photon quantity.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q108',
    questionNumber: 108,
    category: 'Safety',
    subcategory: 'Patient Shielding Consensus',
    question:
      'According to current NCRP Statement No. 13 and AAPM recommendations, why is routine patient gonadal and fetal contact shielding no longer recommended during abdominopelvic radiography?',
    options: [
      'Contact shields frequently obscure anatomy or cover AEC cells (triggering automatic dose spikes) and cannot block internal scatter',
      'Modern digital X-ray tubes emit non-ionizing radiation that does not interact with reproductive tissues',
      'Gonadal tissue has been reclassified as completely radioresistant',
      'Lead aprons are prohibited in hospitals due to magnetic interference with flat-panel detectors',
    ],
    correctAnswer:
      'Contact shields frequently obscure anatomy or cover AEC cells (triggering automatic dose spikes) and cannot block internal scatter',
    explanation:
      'NCRP Statement No. 13 and AAPM/ACR/ASRT consensus advise discontinuing routine patient gonadal/fetal shielding because modern exposure levels are very low, internal scatter accounts for most fetal/gonadal dose, and misplaced shields often obscure anatomy or cover AEC chambers—causing repeats or huge automatic dose increases.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q109',
    questionNumber: 109,
    category: 'Safety',
    subcategory: 'Radiobiology',
    question:
      'Which sequence correctly lists the three Acute Radiation Syndrome (ARS) subsyndromes in order from lowest threshold whole-body dose to highest threshold dose?',
    options: [
      'Hematopoietic (1–10 Gy) → Gastrointestinal (6–10+ Gy) → Cerebrovascular/CNS (>50 Gy)',
      'Cerebrovascular/CNS (1–2 Gy) → Hematopoietic (10–20 Gy) → Gastrointestinal (>50 Gy)',
      'Gastrointestinal (0.5–2 Gy) → Hematopoietic (6–10 Gy) → Cerebrovascular/CNS (20 Gy)',
      'Hematopoietic (0.1 Gy) → Erythema (1 Gy) → Genetic (5 Gy)',
    ],
    correctAnswer: 'Hematopoietic (1–10 Gy) → Gastrointestinal (6–10+ Gy) → Cerebrovascular/CNS (>50 Gy)',
    explanation:
      'Acute Radiation Syndrome follows acute high-dose whole-body exposure (>1 Gy) in order of increasing dose threshold: Hematopoietic syndrome (~1–10 Gy), Gastrointestinal syndrome (~6–10+ Gy), and Cerebrovascular/CNS syndrome (>50 Gy, uniformly fatal within hours to days).',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q110',
    questionNumber: 110,
    category: 'Safety',
    subcategory: 'Radiobiology',
    question:
      'During which stage of human gestation is the embryo/fetus most susceptible to radiation-induced major congenital anomalies (skeletal and organ malformations)?',
    options: [
      'Major organogenesis (weeks 2 through 8 post-conception)',
      'Preimplantation period (days 0 through 9 post-conception)',
      'Third trimester (weeks 28 through 40)',
      'Immediate perinatal period (during labor)',
    ],
    correctAnswer: 'Major organogenesis (weeks 2 through 8 post-conception)',
    explanation:
      'During preimplantation (0–2 weeks), high radiation causes an "all-or-nothing" resorption response. Major organogenesis (weeks 2–8) carries the highest risk of structural congenital anomalies, while weeks 8–15 carry the highest sensitivity for CNS/intellectual deficits.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q111',
    questionNumber: 111,
    category: 'Image Production',
    subcategory: 'X-Ray Production Physics',
    question:
      'What is the minimum tube potential (kVp) required to produce K-shell characteristic X-rays in a tungsten target X-ray tube, and which interaction generates the majority of the diagnostic X-ray beam?',
    options: [
      'At least 70 kVp (tungsten K-shell binding energy is 69.5 keV); bremsstrahlung generates ~80–90% of the beam',
      'At least 20 kVp; characteristic interactions generate 95% of the beam',
      'At least 120 kVp; coherent scattering generates 80% of the beam',
      'At least 40 kVp; thermionic emission generates all X-ray photons directly',
    ],
    correctAnswer:
      'At least 70 kVp (tungsten K-shell binding energy is 69.5 keV); bremsstrahlung generates ~80–90% of the beam',
    explanation:
      'Tungsten has a K-shell electron binding energy of 69.5 keV, so projectile electrons must have at least 70 keV (≥ 70 kVp) to eject a K-shell electron and create useful K-characteristic X-rays. Bremsstrahlung ("braking") radiation produces 80–90% of diagnostic X-rays.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q112',
    questionNumber: 112,
    category: 'Image Production',
    subcategory: 'Scatter Control & Grids',
    question:
      'A portable radiograph taken with a stationary focused grid exhibits normal exposure along a narrow central strip with severe, symmetric bilateral underexposure (grid cutoff) fading out toward both lateral edges. What positioning error caused this appearance?',
    options: [
      'The focused grid was placed upside down (inverted) relative to the X-ray tube',
      'The SID was slightly shorter than the focal range by 2 cm',
      'The technologist used too high a kVp setting',
      'A parallel grid was used at a 180 cm SID',
    ],
    correctAnswer: 'The focused grid was placed upside down (inverted) relative to the X-ray tube',
    explanation:
      'Inverting a focused grid turns the canted peripheral lead strips directly across the diverging X-ray beam, allowing only central rays near the perpendicular central strip to pass while severely attenuating both outer edges symmetrically.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q113',
    questionNumber: 113,
    category: 'Image Production',
    subcategory: 'Digital Image Quality',
    question:
      'A digital radiograph of the abdomen appears noticeably grainy and blotchy (quantum mottle), and the Exposure Index shows a Deviation Index (DI) of −4.2. What is the primary cause and appropriate technical correction?',
    options: [
      'Insufficient X-ray photons reaching the detector (underexposure); increase mAs to improve signal-to-noise ratio',
      'Excessive radiation exposure causing detector saturation; reduce mAs by half',
      'Excessive pixel bit depth; narrow the window width on the display monitor',
      'Focal spot blooming; switch to a larger focal spot size',
    ],
    correctAnswer:
      'Insufficient X-ray photons reaching the detector (underexposure); increase mAs to improve signal-to-noise ratio',
    explanation:
      'Quantum mottle (noise) results from too few X-ray photons reaching the detector (low SNR), confirmed by a strongly negative DI (−4.2 indicates less than half target exposure). Although digital rescaling preserves brightness, increasing mAs is necessary to eliminate mottle.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q114',
    questionNumber: 114,
    category: 'Image Production',
    subcategory: 'Quality Control & Assurance',
    question:
      'During an exposure linearity quality control test, a technologist makes exposures at 100 mA (0.20 s) and 200 mA (0.10 s) at 80 kVp (both equal to 20 mAs). What is the maximum permissible difference between adjacent mA stations?',
    options: [
      'Within ±10% (linearity coefficient ≤ 0.10)',
      'Within ±2% (linearity coefficient ≤ 0.02)',
      'Within ±25% (linearity coefficient ≤ 0.25)',
      'Within ±50% as long as kVp is accurate',
    ],
    correctAnswer: 'Within ±10% (linearity coefficient ≤ 0.10)',
    explanation:
      'Exposure linearity verifies that different mA/time combinations yielding the same mAs produce consistent radiation output (mGy/mAs). Adjacent mA stations must agree within 10% (|X₁ − X₂| / (X₁ + X₂) ≤ 0.10).',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q115',
    questionNumber: 115,
    category: 'Image Production',
    subcategory: 'Digital Informatics & PACS',
    question:
      'Which healthcare IT standards govern digital medical image formatting/transmission in PACS and textual clinical orders/reports between HIS and RIS, respectively, and how many gray levels does a 12-bit image store?',
    options: [
      'DICOM for images and HL7 for HIS/RIS text data; 12-bit stores 4,096 shades of gray (2¹²)',
      'HL7 for images and DICOM for billing text; 12-bit stores 256 shades of gray',
      'JPEG for PACS archiving and PDF for RIS; 12-bit stores 1,024 shades of gray',
      'TCP/IP for images and SMTP for RIS orders; 12-bit stores 120 shades of gray',
    ],
    correctAnswer: 'DICOM for images and HL7 for HIS/RIS text data; 12-bit stores 4,096 shades of gray (2¹²)',
    explanation:
      'DICOM (Digital Imaging and Communications in Medicine) standardizes medical image storage and network transfer in PACS, while HL7 (Health Level 7) exchanges clinical orders and reports across HIS/RIS/EMR. A 12-bit pixel depth provides 2¹² = 4,096 discrete gray values.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q116',
    questionNumber: 116,
    category: 'Procedures',
    subcategory: 'Pediatric Radiography',
    question:
      'When performing an upright AP chest radiograph on an 8-month-old infant in a Pigg-O-Stat immobilizer, which technical adjustment is most important to prevent motion unsharpness, and which normal pediatric mediastinal structure may appear prominent?',
    options: [
      'Use high mA with the shortest possible exposure time; the thymus gland ("sail sign")',
      'Use low mA with a 2-second breathing exposure; the calcified pineal gland',
      'Use a 12:1 Bucky grid at 120 kVp; the ossified xiphoid process',
      'Use a 100 cm SID with expiration exposure; an enlarged left atrium',
    ],
    correctAnswer: 'Use high mA with the shortest possible exposure time; the thymus gland ("sail sign")',
    explanation:
      'Infants cannot hold their breath voluntarily, so high mA and the shortest possible exposure time stop respiratory and cardiac motion. In children under 2 years old, the normal thymus gland commonly widens the superior mediastinum ("thymic sail sign").',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q117',
    questionNumber: 117,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'How do the central ray angulations differ between an AP axial pelvic inlet projection (Bridgeman method) and an AP axial pelvic outlet projection (Taylor method) on a supine trauma patient?',
    options: [
      'Inlet uses 40° caudad to profile the pelvic ring; outlet uses 20°–35° cephalad (males) or 30°–45° cephalad (females) to demonstrate anterior pubic/ischial rami',
      'Inlet uses 40° cephalad; outlet uses 30° caudad',
      'Both inlet and outlet use a perpendicular central ray with 45° oblique body rotation',
      'Inlet uses 15° cephalad; outlet uses 10° caudad',
    ],
    correctAnswer:
      'Inlet uses 40° caudad to profile the pelvic ring; outlet uses 20°–35° cephalad (males) or 30°–45° cephalad (females) to demonstrate anterior pubic/ischial rami',
    explanation:
      'Pelvic ring trauma relies on the 40° caudad inlet view to evaluate anterior-posterior displacement of the pelvic brim, and the cephalad outlet view (20°–35° males, 30°–45° females) to evaluate superior-inferior displacement and the pubic/ischial rami and sacrum.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q118',
    questionNumber: 118,
    category: 'Procedures',
    subcategory: 'Spine & Pelvis Procedures',
    question:
      'When a routine lateral cervical spine radiograph fails to demonstrate the C7–T1 intervertebral junction due to broad shoulders, how should the patient and central ray be positioned for a cervicothoracic (Swimmer’s) lateral projection?',
    options: [
      'Elevate the arm closest to the IR overhead, depress the opposite shoulder anteriorly/inferiorly, and direct the CR perpendicular (or 3°–5° caudad if shoulder depression is limited) to T1',
      'Raise both arms overhead and angle the CR 25° cephalad toward C4',
      'Depress both shoulders equally and rotate the torso 45° RAO',
      'Place the patient prone with a 30° caudad CR at the spinous process of C2',
    ],
    correctAnswer:
      'Elevate the arm closest to the IR overhead, depress the opposite shoulder anteriorly/inferiorly, and direct the CR perpendicular (or 3°–5° caudad if shoulder depression is limited) to T1',
    explanation:
      'The Swimmer’s (Twining) lateral separates the humeral heads vertically by elevating the IR-side arm and depressing the remote shoulder, opening a clear view of the C7–T1 interspace. A slight 3°–5° caudad CR compensates if the remote shoulder cannot be sufficiently depressed.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q119',
    questionNumber: 119,
    category: 'Procedures',
    subcategory: 'Thorax & Abdomen Procedures',
    question:
      'Which positioning criterion confirms the absence of thoracic rotation on a properly executed left lateral chest radiograph?',
    options: [
      'Posterior ribs are superimposed within 1 cm (0.5 in), and the sternum is demonstrated in true profile without foreshortening',
      'The right and left clavicles are separated by at least 5 cm horizontally',
      'The costophrenic angles are completely obscured by the humeral shafts',
      'The vertebral column appears shifted anteriorly over the cardiac silhouette',
    ],
    correctAnswer:
      'Posterior ribs are superimposed within 1 cm (0.5 in), and the sternum is demonstrated in true profile without foreshortening',
    explanation:
      'On a true lateral chest radiograph, the midsagittal plane is parallel to the IR so posterior ribs superimpose (allowing ≤ 1 cm separation due to beam divergence of the upside ribs) and the sternum lies cleanly in profile anteriorly.',
    active: true,
    source: 'Clinical Expansion',
  },
  {
    id: 'ARRT-Q120',
    questionNumber: 120,
    category: 'Procedures',
    subcategory: 'Digestive & Urinary Procedures',
    question:
      'A patient with suspected esophageal or bowel perforation is scheduled for an upper gastrointestinal fluoroscopic study. Which oral contrast medium must be selected, and what specific contraindication applies to high-osmolar water-soluble iodinated agents?',
    options: [
      'Select water-soluble iodinated contrast (avoiding barium sulfate); avoid high-osmolar water-soluble agents if tracheobronchial aspiration is suspected due to pulmonary edema risk',
      'Select high-density barium sulfate to seal the perforation site',
      'Select air-only negative contrast because iodinated agents are radiolucent',
      'Select oil-based iodinated contrast for rapid gastrointestinal absorption',
    ],
    correctAnswer:
      'Select water-soluble iodinated contrast (avoiding barium sulfate); avoid high-osmolar water-soluble agents if tracheobronchial aspiration is suspected due to pulmonary edema risk',
    explanation:
      'Barium sulfate is strictly contraindicated when GI perforation is suspected because leaked barium cannot be absorbed and causes severe chemical peritonitis/mediastinitis. Water-soluble iodinated contrast is used instead—though hyperosmolar agents (e.g., Gastrografin) must be avoided if aspiration risk exists because they can draw fluid into the alveoli and cause severe pulmonary edema (use low-osmolar nonionic iodinated contrast instead).',
    active: true,
    source: 'Clinical Expansion',
  },
];
