import {
  ArrtStandardVersion,
  CompetencyLog,
  ExamCreditBucket,
  PracticeCaseEntry,
  PracticeGateOverride,
  RadiologyExam,
} from '../types';

export const ARRT_STANDARD_TARGETS: Record<
  ArrtStandardVersion,
  {
    version: ArrtStandardVersion;
    label: string;
    effectiveNote: string;
    mandatoryTarget: number;
    electiveTarget: number;
    totalTarget: number;
    maxImagingSimulations: number;
    minHeadElectives: number;
    minFluoroElectives: number;
    minCArmMandatory: number;
  }
> = {
  '2022': {
    version: '2022',
    label: 'ARRT 2022 Standard',
    effectiveNote: 'Eligible for 2027 & 2028 graduates (36 Mandatory / 15 Elective = 51).',
    mandatoryTarget: 36,
    electiveTarget: 15,
    totalTarget: 51,
    maxImagingSimulations: 10,
    minHeadElectives: 1,
    minFluoroElectives: 2,
    minCArmMandatory: 2,
  },
  '2027': {
    version: '2027',
    label: 'ARRT 2027 Standard',
    effectiveNote:
      'Effective March 1, 2027; mandatory for graduates after Feb 28, 2029 (35 Mandatory / 17 Elective = 52).',
    mandatoryTarget: 35,
    electiveTarget: 17,
    totalTarget: 52,
    maxImagingSimulations: 10,
    minHeadElectives: 1,
    minFluoroElectives: 2,
    minCArmMandatory: 2,
  },
};

export const ARRT_ANATOMICAL_REGIONS = [
  'ALL',
  'Chest & Thorax',
  'Upper Extremity',
  'Lower Extremity',
  'Head',
  'Spine & Pelvis',
  'Abdomen',
  'Mobile Radiographic Studies',
  'Pediatric Patient',
  'Geriatric Patient',
  'Fluoroscopy Studies',
  'Mobile C-Arm Studies',
] as const;

export const INITIAL_ARRT_LAB_CLEARED_REGIONS: Record<string, boolean> = {
  'Chest & Thorax': true,
  'Upper Extremity': true,
  'Lower Extremity': true,
  Head: false,
  'Spine & Pelvis': true,
  Abdomen: true,
  'Mobile Radiographic Studies': true,
  'Pediatric Patient': false,
  'Geriatric Patient': true,
  'Fluoroscopy Studies': false,
  'Mobile C-Arm Studies': false,
};

/**
 * Complete ARRT Radiography Clinical Competency Procedure Matrix (2022 & 2027 Standards)
 * + JRCERT Direct Supervision & Simulation Eligibility Designations.
 *
 * 2027 Totals: 35 Mandatory + 17 Elective (>= 1 Head, >= 2 Fluoroscopy) = 52 Imaging Procedures.
 * 2022 Totals: 36 Mandatory + 15 Elective = 51 Imaging Procedures (Pediatric Chest Mandatory; IVU Elective).
 * Max Simulated Imaging Procedures: 10 (General Patient Care skills excluded from cap).
 */
export const ARRT_IMAGING_PROCEDURES: RadiologyExam[] = [
  // ==================== A. Chest & Thorax (3 Mandatory, 4 Elective) ====================
  {
    id: 'IMG-01',
    name: 'Chest Routine (PA & Lateral)',
    region: 'Chest & Thorax',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-02',
    name: 'Chest AP (Wheelchair or Stretcher)',
    region: 'Chest & Thorax',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-03',
    name: 'Ribs (Unilateral or Bilateral)',
    region: 'Chest & Thorax',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-41',
    name: 'Chest Lateral Decubitus',
    region: 'Chest & Thorax',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-04',
    name: 'Sternum',
    region: 'Chest & Thorax',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-42',
    name: 'Upper Airway (Soft-Tissue Neck)',
    region: 'Chest & Thorax',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-43',
    name: 'Sternoclavicular Joints',
    region: 'Chest & Thorax',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },

  // ==================== B. Upper Extremity (10 Mandatory, 2 Elective) ====================
  {
    id: 'IMG-44',
    name: 'Thumb or Finger',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-05',
    name: 'Hand',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-06',
    name: 'Wrist',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-45',
    name: 'Forearm',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-07',
    name: 'Elbow',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-46',
    name: 'Humerus',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-08',
    name: 'Shoulder',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-47',
    name: 'Clavicle',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-09',
    name: 'Trauma: Shoulder or Humerus (Scapular Y, Transthoracic, or Axial)',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-48',
    name: 'Trauma: Upper Extremity (Non-Shoulder)',
    region: 'Upper Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-49',
    name: 'Scapula',
    region: 'Upper Extremity',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-50',
    name: 'AC Joints',
    region: 'Upper Extremity',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },

  // ==================== C. Lower Extremity (6 Mandatory, 3 Elective) ====================
  {
    id: 'IMG-10',
    name: 'Foot',
    region: 'Lower Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-11',
    name: 'Ankle',
    region: 'Lower Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-12',
    name: 'Knee',
    region: 'Lower Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-51',
    name: 'Tibia-Fibula',
    region: 'Lower Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-13',
    name: 'Femur',
    region: 'Lower Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-52',
    name: 'Trauma: Lower Extremity',
    region: 'Lower Extremity',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-53',
    name: 'Toes',
    region: 'Lower Extremity',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-14',
    name: 'Patella',
    region: 'Lower Extremity',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-54',
    name: 'Calcaneus',
    region: 'Lower Extremity',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },

  // ==================== D. Head (0 Mandatory, 7 Elective; >= 1 Required) ====================
  {
    id: 'IMG-15',
    name: 'Skull',
    region: 'Head',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-16',
    name: 'Facial Bones',
    region: 'Head',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-55',
    name: 'Mandible',
    region: 'Head',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-56',
    name: 'Temporomandibular Joints (TMJs)',
    region: 'Head',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-57',
    name: 'Nasal Bones',
    region: 'Head',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-17',
    name: 'Orbits',
    region: 'Head',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-18',
    name: 'Paranasal Sinuses',
    region: 'Head',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },

  // ==================== E. Spine & Pelvis (7 Mandatory, 4 Elective) ====================
  {
    id: 'IMG-19',
    name: 'Cervical Spine',
    region: 'Spine & Pelvis',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-20',
    name: 'Thoracic Spine',
    region: 'Spine & Pelvis',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-21',
    name: 'Lumbar Spine',
    region: 'Spine & Pelvis',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-23',
    name: 'Pelvis',
    region: 'Spine & Pelvis',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-24',
    name: 'Hip',
    region: 'Spine & Pelvis',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-22',
    name: 'Cross-Table (Horizontal Beam) Lateral Spine (Patient Recumbent)',
    region: 'Spine & Pelvis',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-25',
    name: 'Cross-Table (Horizontal Beam) Lateral Hip (Patient Recumbent)',
    region: 'Spine & Pelvis',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-58',
    name: 'Thoracolumbar Spine',
    region: 'Spine & Pelvis',
    type: 'Elective',
    type2022: 'Removed',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
    standardNote: 'Added in ARRT 2027 Standard',
  },
  {
    id: 'IMG-59',
    name: 'Sacrum and/or Coccyx',
    region: 'Spine & Pelvis',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-60',
    name: 'Scoliosis Series',
    region: 'Spine & Pelvis',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-61',
    name: 'Sacroiliac Joints',
    region: 'Spine & Pelvis',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },

  // ==================== F. Abdomen (2 Mandatory, 2 Elective in 2027) ====================
  {
    id: 'IMG-26',
    name: 'Abdomen Supine (KUB)',
    region: 'Abdomen',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-27',
    name: 'Abdomen Upright',
    region: 'Abdomen',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-62',
    name: 'Abdomen Decubitus',
    region: 'Abdomen',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-28',
    name: 'Nasogastric/Enteric or Orogastric/Enteric Tube Placement (e.g., Dobhoff)',
    region: 'Abdomen',
    type: 'Elective',
    type2022: 'Removed',
    type2027: 'Elective',
    simEligible: true,
    creditBucket: 'GENERAL',
    standardNote: 'Added in ARRT 2027 Standard',
  },
  {
    id: 'IMG-63',
    name: 'Intravenous Urography (IVU)',
    region: 'Abdomen',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Removed',
    simEligible: false,
    creditBucket: 'GENERAL',
    standardNote: '2022 Standard only (Removed in ARRT 2027)',
  },

  // ==================== G. Mobile Radiographic Studies (3 Mandatory, Direct Supervision Always) ====================
  {
    id: 'IMG-35',
    name: 'Mobile Chest',
    region: 'Mobile Radiographic Studies',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    requiresDirectSupervisionAlways: true,
    creditBucket: 'GENERAL',
    standardNote: 'JRCERT: Direct Supervision Always Required',
  },
  {
    id: 'IMG-36',
    name: 'Mobile Abdomen',
    region: 'Mobile Radiographic Studies',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    requiresDirectSupervisionAlways: true,
    creditBucket: 'GENERAL',
    standardNote: 'JRCERT: Direct Supervision Always Required',
  },
  {
    id: 'IMG-37',
    name: 'Mobile Upper or Lower Extremity',
    region: 'Mobile Radiographic Studies',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    requiresDirectSupervisionAlways: true,
    creditBucket: 'GENERAL',
    standardNote: 'JRCERT: Direct Supervision Always Required',
  },

  // ==================== H. Pediatric Patient (Age <= 6 Years; 0 Mandatory in 2027, 4 Elective) ====================
  {
    id: 'IMG-38',
    name: 'Pediatric Chest Routine (Age ≤ 6)',
    region: 'Pediatric Patient',
    type: 'Elective',
    type2022: 'Mandatory',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'GENERAL',
    standardNote: 'Mandatory in 2022 · Moved to Elective in 2027',
  },
  {
    id: 'IMG-64',
    name: 'Pediatric Upper or Lower Extremity (Age ≤ 6)',
    region: 'Pediatric Patient',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-65',
    name: 'Pediatric Abdomen (Age ≤ 6)',
    region: 'Pediatric Patient',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-66',
    name: 'Pediatric Mobile Study (Age ≤ 6)',
    region: 'Pediatric Patient',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    requiresDirectSupervisionAlways: true,
    creditBucket: 'GENERAL',
    standardNote: 'JRCERT: Direct Supervision Always Required',
  },

  // ==================== I. Geriatric Patient (Age >= 65 AND Impaired; 2 Mandatory, 1 Elective) ====================
  {
    id: 'IMG-39',
    name: 'Geriatric Chest Routine (Age ≥ 65 & Impaired)',
    region: 'Geriatric Patient',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-67',
    name: 'Geriatric Upper or Lower Extremity (Age ≥ 65 & Impaired)',
    region: 'Geriatric Patient',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'GENERAL',
  },
  {
    id: 'IMG-40',
    name: 'Geriatric Hip or Spine (Age ≥ 65 & Impaired)',
    region: 'Geriatric Patient',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'GENERAL',
  },

  // ==================== J. Fluoroscopy Studies (Standalone Elective, >= 2 Required, Sim: NO) ====================
  {
    id: 'IMG-29',
    name: 'Upper GI Series (Single or Double Contrast)',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
    standardNote: 'Fluoroscopy Elective (Cannot overlap with Mobile C-Arm Mandatory)',
  },
  {
    id: 'IMG-68',
    name: 'Contrast Enema (Single or Double Contrast)',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
  },
  {
    id: 'IMG-69',
    name: 'Small Bowel Series',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
  },
  {
    id: 'IMG-30',
    name: 'Esophagus (NOT Swallowing Dysfunction Study)',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
  },
  {
    id: 'IMG-70',
    name: 'Cystography / Cystourethrography',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
  },
  {
    id: 'IMG-71',
    name: 'ERCP',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
  },
  {
    id: 'IMG-32',
    name: 'Myelography / Lumbar Puncture / Epidural Injections',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
    standardNote: 'Expanded scope in ARRT 2027',
  },
  {
    id: 'IMG-31',
    name: 'Arthrography / Joint Injection / Aspiration',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
    standardNote: 'Expanded scope in ARRT 2027',
  },
  {
    id: 'IMG-72',
    name: 'Hysterosalpingography (HSG)',
    region: 'Fluoroscopy Studies',
    type: 'Elective',
    type2022: 'Elective',
    type2027: 'Elective',
    simEligible: false,
    creditBucket: 'FLUOROSCOPY',
  },

  // ==================== K. Mobile C-Arm Studies (Standalone Mandatory — BOTH Required, Sim: NO) ====================
  {
    id: 'IMG-33',
    name: 'C-Arm Procedure (>1 Projection — Pain Mgmt, Line, or Ortho Non-Sterile)',
    region: 'Mobile C-Arm Studies',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    creditBucket: 'MOBILE_C_ARM',
    standardNote: 'Mobile C-Arm Mandatory (Distinct from Fluoroscopy Electives)',
  },
  {
    id: 'IMG-34',
    name: 'Surgical C-Arm Procedure (Around Sterile Field in OR)',
    region: 'Mobile C-Arm Studies',
    type: 'Mandatory',
    type2022: 'Mandatory',
    type2027: 'Mandatory',
    simEligible: false,
    requiresDirectSupervisionAlways: true,
    creditBucket: 'MOBILE_C_ARM',
    standardNote: 'JRCERT: Direct Supervision Always Required · Distinct from Fluoroscopy',
  },
];

export function getExamRequirementType(
  exam: RadiologyExam,
  version: ArrtStandardVersion = '2027'
): 'Mandatory' | 'Elective' | 'Removed' {
  if (version === '2022') {
    if (exam.type2022) return exam.type2022;
  } else if (exam.type2027) {
    return exam.type2027;
  }
  return exam.type === 'Mandatory' ? 'Mandatory' : 'Elective';
}

export function getExamsForStandard(version: ArrtStandardVersion = '2027'): RadiologyExam[] {
  return ARRT_IMAGING_PROCEDURES.filter(
    (exam) => getExamRequirementType(exam, version) !== 'Removed'
  ).map((exam) => ({
    ...exam,
    type: getExamRequirementType(exam, version),
  }));
}

export function getExamCreditBucket(exam?: RadiologyExam | null): ExamCreditBucket {
  if (!exam) return 'GENERAL';
  if (exam.creditBucket) return exam.creditBucket;
  if (exam.region === 'Fluoroscopy Studies') return 'FLUOROSCOPY';
  if (exam.region === 'Mobile C-Arm Studies') return 'MOBILE_C_ARM';
  return 'GENERAL';
}

/**
 * Hardcoded pre-competency practice case requirement:
 * - Mandatory exams: 3 verified practice cases
 * - Elective exams: 2 verified practice cases
 * Dynamically recomputed per student's active ARRT standard version without invalidating prior logs.
 */
export function getRequiredPracticeCaseCount(
  exam: RadiologyExam,
  version: ArrtStandardVersion = '2027'
): number {
  const reqType = getExamRequirementType(exam, version);
  return reqType === 'Mandatory' ? 3 : 2;
}

export interface PracticeGateEvaluation {
  procedureId: string;
  requiredCount: number;
  verifiedCount: number;
  pendingCount: number;
  totalLoggedCount: number;
  override?: PracticeGateOverride;
  isUnlocked: boolean;
  remainingNeeded: number;
}

export function evaluatePracticeCaseGate(params: {
  studentId: string;
  exam: RadiologyExam;
  standardVersion: ArrtStandardVersion;
  practiceCases: PracticeCaseEntry[];
  overrides: PracticeGateOverride[];
}): PracticeGateEvaluation {
  const { studentId, exam, standardVersion, practiceCases, overrides } = params;
  const requiredCount = getRequiredPracticeCaseCount(exam, standardVersion);
  const normExamName = exam.name.trim().toLowerCase();

  const matchingCases = practiceCases.filter((c) => {
    if (c.studentId !== studentId) return false;
    if (c.procedureId) return c.procedureId === exam.id;
    return c.examPerformed.trim().toLowerCase() === normExamName;
  });

  const verifiedCount = matchingCases.filter(
    (c) => c.verified === true || c.verificationStatus === 'Verified'
  ).length;
  const pendingCount = matchingCases.length - verifiedCount;

  const override = overrides.find(
    (ov) => ov.studentId === studentId && ov.procedureId === exam.id
  );

  const isUnlocked = verifiedCount >= requiredCount || Boolean(override);
  const remainingNeeded = Math.max(0, requiredCount - verifiedCount);

  return {
    procedureId: exam.id,
    requiredCount,
    verifiedCount,
    pendingCount,
    totalLoggedCount: matchingCases.length,
    override,
    isUnlocked,
    remainingNeeded,
  };
}

/**
 * Evaluates JRCERT Direct Supervision requirements.
 * Direct Supervision (physical co-presence required, remote observation prohibited) applies to:
 * - Pre-competency procedures (before verified competency on that exam)
 * - All repeat exposures
 * - All mobile radiographic studies, pediatric mobile studies, and Surgical C-Arm procedures
 */
export function evaluateJrcertSupervision(params: {
  exam: RadiologyExam;
  repeatRequired: boolean;
  hasPriorVerifiedCompetency: boolean;
}): {
  supervisionMode: 'Direct Supervision' | 'Indirect Supervision';
  mandatoryDirect: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  if (!params.hasPriorVerifiedCompetency) {
    reasons.push('Pre-competency exam (Direct Supervision required until verified)');
  }
  if (params.repeatRequired) {
    reasons.push('Repeat exposure performed (JRCERT requires physical presence during all repeats)');
  }
  if (params.exam.requiresDirectSupervisionAlways) {
    reasons.push(`${params.exam.name} always requires Direct Supervision regardless of competency`);
  }
  const mandatoryDirect = reasons.length > 0;
  return {
    supervisionMode: mandatoryDirect ? 'Direct Supervision' : 'Indirect Supervision',
    mandatoryDirect,
    reasons,
  };
}

/**
 * Checks the ARRT Fluoroscopy vs. Mobile C-Arm non-overlap rule:
 * A single clinicalCaseId cannot earn credit in BOTH Fluoroscopy Studies and Mobile C-Arm Studies.
 */
export function findCArmFluoroOverlapConflict(params: {
  logs: CompetencyLog[];
  studentId: string;
  clinicalCaseId?: string;
  targetBucket: ExamCreditBucket;
}): CompetencyLog | undefined {
  const { logs, studentId, clinicalCaseId, targetBucket } = params;
  if (targetBucket !== 'FLUOROSCOPY' && targetBucket !== 'MOBILE_C_ARM') return undefined;
  const cleanCaseId = (clinicalCaseId || '').trim().toLowerCase();
  if (!cleanCaseId) return undefined;

  const oppositeBucket: ExamCreditBucket =
    targetBucket === 'FLUOROSCOPY' ? 'MOBILE_C_ARM' : 'FLUOROSCOPY';

  return logs.find((l) => {
    if (l.studentId !== studentId || l.status === 'Rejected') return false;
    const logCaseId = (l.clinicalCaseId || l.patientRef || '').trim().toLowerCase();
    if (!logCaseId || logCaseId !== cleanCaseId) return false;
    const logBucket: ExamCreditBucket =
      l.creditBucket ||
      (l.region === 'Fluoroscopy Studies'
        ? 'FLUOROSCOPY'
        : l.region === 'Mobile C-Arm Studies'
        ? 'MOBILE_C_ARM'
        : 'GENERAL');
    return logBucket === oppositeBucket;
  });
}

/**
 * Resolves effective 3-tier Faculty Anatomy Clearance for a student:
 * Individual Student Override -> Cohort Override -> Program Default.
 */
export function resolveEffectiveLabClearedRegions(params: {
  programDefaults: Record<string, boolean>;
  cohortOverrides?: Record<string, Record<string, boolean>>;
  studentOverrides?: Record<string, Record<string, boolean>>;
  studentId?: string;
  cohort?: string;
}): Record<string, boolean> {
  const { programDefaults, cohortOverrides, studentOverrides, studentId, cohort } = params;
  return {
    ...INITIAL_ARRT_LAB_CLEARED_REGIONS,
    ...programDefaults,
    ...(cohort && cohortOverrides?.[cohort] ? cohortOverrides[cohort] : {}),
    ...(studentId && studentOverrides?.[studentId] ? studentOverrides[studentId] : {}),
  };
}
