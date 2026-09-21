import type { BuildingRecord, ActivityItem, SensorSession } from '../types/building';

export const INITIAL_SENSOR_SESSIONS: SensorSession[] = [
  {
    sessionId: "INS-2026-042",
    buildingId: "BLD-0001",
    buildingName: "Central Library & Civic Archive",
    deviceId: "PIN-001",
    startedAt: "2026-03-15T09:30:00Z",
    endedAt: "2026-03-15T09:48:00Z",
    durationMinutes: 18,
    status: "Completed",
    operatorName: "Er. Rameshwar Dayal",
    notes: "Portable node mounted on Level 1 east structural column C4 for routine dynamic testing during library operating hours.",
    thresholdsOk: true,
    statusMessage: "Recorded readings are within configured prototype thresholds.",
    summary: {
      avgVibration: 0.38,
      maxVibration: 0.54,
      avgTilt: 0.04,
      avgTemp: 24.2,
      avgHumidity: 48,
      avgStrain: 142
    },
    readings: [
      { timeOffsetSec: 0, timestamp: "09:30:00", vibration: 0.32, tilt: 0.03, temperature: 23.8, humidity: 49, strain: 138 },
      { timeOffsetSec: 120, timestamp: "09:32:00", vibration: 0.35, tilt: 0.04, temperature: 23.9, humidity: 49, strain: 140 },
      { timeOffsetSec: 240, timestamp: "09:34:00", vibration: 0.41, tilt: 0.04, temperature: 24.1, humidity: 48, strain: 141 },
      { timeOffsetSec: 360, timestamp: "09:36:00", vibration: 0.48, tilt: 0.04, temperature: 24.2, humidity: 48, strain: 144 },
      { timeOffsetSec: 480, timestamp: "09:38:00", vibration: 0.54, tilt: 0.05, temperature: 24.3, humidity: 48, strain: 147 },
      { timeOffsetSec: 600, timestamp: "09:40:00", vibration: 0.42, tilt: 0.04, temperature: 24.4, humidity: 47, strain: 145 },
      { timeOffsetSec: 720, timestamp: "09:42:00", vibration: 0.36, tilt: 0.04, temperature: 24.4, humidity: 48, strain: 141 },
      { timeOffsetSec: 840, timestamp: "09:44:00", vibration: 0.33, tilt: 0.03, temperature: 24.5, humidity: 48, strain: 139 },
      { timeOffsetSec: 960, timestamp: "09:46:00", vibration: 0.31, tilt: 0.03, temperature: 24.5, humidity: 47, strain: 138 },
      { timeOffsetSec: 1080, timestamp: "09:48:00", vibration: 0.30, tilt: 0.03, temperature: 24.6, humidity: 47, strain: 137 }
    ]
  },
  {
    sessionId: "INS-2025-119",
    buildingId: "BLD-0002",
    buildingName: "Metro Health Memorial Wing",
    deviceId: "PIN-001",
    startedAt: "2025-10-18T11:00:00Z",
    endedAt: "2025-10-18T11:22:00Z",
    durationMinutes: 22,
    status: "Completed",
    operatorName: "Er. D. P. Sharma",
    notes: "Mounted near emergency stairwell 2 and Level 3 diagnostic suite. Monitored HVAC vibration transmission.",
    thresholdsOk: true,
    statusMessage: "Recorded readings are within configured prototype thresholds.",
    summary: {
      avgVibration: 0.62,
      maxVibration: 0.88,
      avgTilt: 0.09,
      avgTemp: 22.8,
      avgHumidity: 52,
      avgStrain: 195
    },
    readings: [
      { timeOffsetSec: 0, timestamp: "11:00:00", vibration: 0.52, tilt: 0.08, temperature: 22.5, humidity: 53, strain: 185 },
      { timeOffsetSec: 180, timestamp: "11:03:00", vibration: 0.58, tilt: 0.08, temperature: 22.6, humidity: 52, strain: 190 },
      { timeOffsetSec: 360, timestamp: "11:06:00", vibration: 0.74, tilt: 0.09, temperature: 22.8, humidity: 52, strain: 198 },
      { timeOffsetSec: 540, timestamp: "11:09:00", vibration: 0.88, tilt: 0.10, temperature: 22.9, humidity: 51, strain: 205 },
      { timeOffsetSec: 720, timestamp: "11:12:00", vibration: 0.65, tilt: 0.09, temperature: 23.0, humidity: 52, strain: 199 },
      { timeOffsetSec: 900, timestamp: "11:15:00", vibration: 0.55, tilt: 0.08, temperature: 23.0, humidity: 52, strain: 192 },
      { timeOffsetSec: 1080, timestamp: "11:18:00", vibration: 0.51, tilt: 0.08, temperature: 23.1, humidity: 51, strain: 188 }
    ]
  }
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: "ACT-01",
    timestamp: "2026-03-15T10:15:00Z",
    type: "inspection_completed",
    buildingId: "BLD-0001",
    buildingName: "Central Library & Civic Archive",
    description: "Annual Structural & Life Safety Audit recorded by Er. Rameshwar Dayal. Result: Passed.",
    actor: "Er. Rameshwar Dayal"
  },
  {
    id: "ACT-02",
    timestamp: "2026-03-15T09:48:00Z",
    type: "sensor_completed",
    buildingId: "BLD-0001",
    buildingName: "Central Library & Civic Archive",
    description: "Portable Inspection Node PIN-001 session INS-2026-042 completed (18 min run). All parameters within thresholds.",
    actor: "PIN-001 Operator"
  },
  {
    id: "ACT-03",
    timestamp: "2026-02-12T14:30:00Z",
    type: "maintenance_added",
    buildingId: "BLD-0001",
    buildingName: "Central Library & Civic Archive",
    description: "Elastomeric roof membrane coating and expansion joint seal completed (₹1,45,000).",
    actor: "National Waterproofing"
  },
  {
    id: "ACT-04",
    timestamp: "2026-01-22T16:00:00Z",
    type: "inspection_completed",
    buildingId: "BLD-0003",
    buildingName: "Rajpath Commerce Tower",
    description: "Structural basement retaining wall audit completed. Result: Passed.",
    actor: "SGS India"
  },
  {
    id: "ACT-05",
    timestamp: "2025-11-20T11:45:00Z",
    type: "maintenance_added",
    buildingId: "BLD-0002",
    buildingName: "Metro Health Memorial Wing",
    description: "Smoke damper actuator procurement and emergency battery pack swap initiated.",
    actor: "Ceasefire Systems"
  }
];

export const INITIAL_BUILDINGS: BuildingRecord[] = [
  {
    id: "BLD-0001",
    name: "Central Library & Civic Archive",
    location: "Ghaziabad, Uttar Pradesh",
    address: "Plot 14, Sector 12, Raj Nagar Institutional Area",
    type: "Educational",
    constructionYear: 1998,
    approvalYear: 1997,
    completionYear: 1998,
    floors: 3,
    owner: "Ghaziabad Municipal Corporation",
    lastRenovation: 2018,
    lastInspection: "2026-03-15",
    lastMaintenance: "2026-02-12",
    condition: "Good",
    status: "Good",
    structuralHealthScore: 92,
    maintenanceStatus: "Good",
    inspectionStatus: "Up to Date",
    riskRating: "Low",
    totalAreaSqFt: 48500,
    occupancyPermitNumber: "GDA/OCC/1998/412",
    description: "Three-storey reinforced concrete public library and digital archives repository. Features high-load archive storage floors, climate-controlled reading halls, and accessible public civic service counters.",
    sensorSessions: [INITIAL_SENSOR_SESSIONS[0]],
    lifecycle: [
      {
        id: "LC-101",
        year: 1997,
        phase: "Planning",
        event: "Architectural Plans Submitted",
        description: "Initial architectural and structural drawings approved by Ghaziabad Development Authority.",
        referenceDoc: "GDA-PLN-1997-092",
        inspectorOrAuthority: "Town Planning Department"
      },
      {
        id: "LC-102",
        year: 1997,
        phase: "Approved",
        event: "Municipal Clearance Granted",
        description: "Statutory environmental and seismic zone-IV building permit issued.",
        referenceDoc: "GDA-SANCTION-97-11",
        inspectorOrAuthority: "GDA Engineering Cell"
      },
      {
        id: "LC-103",
        year: 1998,
        phase: "Constructed",
        event: "Structural Shell Completed",
        description: "RCC framing, load-bearing slab casting, and fire-resistant masonry completed on schedule.",
        referenceDoc: "COMP-CERT-1998-04",
        inspectorOrAuthority: "Chief Engineer (Civil)"
      },
      {
        id: "LC-104",
        year: 1999,
        phase: "Occupied",
        event: "Official Commissioning",
        description: "Occupancy certificate cleared. Facility handed over to Directorate of Public Libraries.",
        referenceDoc: "OCC-PERMIT-1999",
        inspectorOrAuthority: "Municipal Commissioner"
      },
      {
        id: "LC-105",
        year: 2008,
        phase: "Renovated",
        event: "HVAC & Electrical Modernization",
        description: "Replacement of legacy central chilling units with energy-efficient heat pumps and wiring replacement.",
        referenceDoc: "MOD-WRK-2008",
        inspectorOrAuthority: "Public Works Department"
      },
      {
        id: "LC-106",
        year: 2018,
        phase: "Renovated",
        event: "Digital Archive Expansion",
        description: "Conversion of south wing into fire-suppressed server rooms with FM-200 gas systems and rooftop solar installation.",
        referenceDoc: "RNV-2018-02",
        inspectorOrAuthority: "Smart City Infrastructure Cell"
      },
      {
        id: "LC-107",
        year: 2026,
        phase: "Inspected",
        event: "Annual Structural & Life Safety Audit",
        description: "Routine five-year non-destructive concrete rebound hammer test and fire egress drill passed with zero critical non-conformities.",
        referenceDoc: "AUDIT-2026-Q1",
        inspectorOrAuthority: "Bureau Veritas Third-Party Audit"
      },
      {
        id: "LC-108",
        year: 2026,
        phase: "Current Status",
        event: "Operational — Good Condition",
        description: "Active civic library handling ~1,800 daily visitors. Next scheduled routine inspection due in March 2027.",
        referenceDoc: "REGISTRY-VERIFIED",
        inspectorOrAuthority: "Building DNA Platform"
      }
    ],
    inspections: [
      {
        id: "INSP-01",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        date: "2026-03-15",
        type: "Structural Integrity",
        inspector: "Er. Rameshwar Dayal (GMC Empanelled)",
        result: "Passed",
        observations: "Concrete columns show no spalling. Minor hairline settlement crack on terrace parapet, non-structural. Dynamic vibration baseline within threshold.",
        actionRequired: "Apply polyurethane sealant to parapet joint prior to monsoon.",
        nextInspectionDate: "2027-03-15",
        instrumentReadings: {
          vibrationRms: 0.38,
          tiltAngleDeg: 0.04,
          ambientTempC: 24.2,
          relativeHumidityPct: 48,
          concreteMicrostrain: 142,
          deviceId: "PIN-001",
          statusNotice: "Recorded readings are within configured prototype thresholds."
        },
        attachments: ["PIN-001-Telemetery-Log.csv", "Column-Photos-C4.jpg"]
      },
      {
        id: "INSP-02",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        date: "2025-08-20",
        type: "Fire & Life Safety",
        inspector: "Fire Officer S. K. Tyagi (CFO Office)",
        result: "Passed",
        observations: "Wet riser pump pressure maintained at 7.2 bar. All 24 hydrants and emergency directional exits tested.",
        actionRequired: "Refill 4 dry chemical powder extinguishers in basement stacks.",
        nextInspectionDate: "2026-08-20"
      },
      {
        id: "INSP-03",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        date: "2024-11-10",
        type: "Electrical & Systems",
        inspector: "State Electrical Inspectorate",
        result: "Passed",
        observations: "Earthing resistance verified at 1.8 ohms. Earth leakage circuit breakers operational.",
        actionRequired: "Standard cable dressing inside main sub-distribution board.",
        nextInspectionDate: "2025-11-10"
      }
    ],
    maintenance: [
      {
        id: "MNT-01",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        date: "2026-02-12",
        category: "Structural",
        description: "Elastomeric roof membrane coating and expansion joint seal refurbishment.",
        contractor: "National Waterproofing Solutions",
        cost: 145000,
        status: "Completed",
        nextCheckDate: "2027-02-15"
      },
      {
        id: "MNT-02",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        date: "2025-10-05",
        category: "Fire Safety",
        description: "Pump room main diesel jockey pump overhaul and valve gasket replacements.",
        contractor: "Safeguard Engineering Services",
        cost: 62000,
        status: "Completed",
        nextCheckDate: "2026-10-05"
      },
      {
        id: "MNT-03",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        date: "2025-04-18",
        category: "Electrical",
        description: "Annual maintenance service on 250 kVA silent diesel generator set and battery bank replacement.",
        contractor: "Cummins Service Point",
        cost: 84000,
        status: "Completed",
        nextCheckDate: "2026-04-20"
      }
    ],
    documents: [
      {
        id: "DOC-01",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        name: "Building Sanction Plan & Structural Layout",
        type: "Approval",
        issueDate: "1997-04-12",
        issuingAuthority: "Ghaziabad Development Authority",
        referenceNumber: "GDA/BP/97/0189",
        fileSize: "4.8 MB",
        visibility: "Public",
        verified: true
      },
      {
        id: "DOC-02",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        name: "Formal Certificate of Completion",
        type: "Completion",
        issueDate: "1998-11-28",
        issuingAuthority: "Directorate of Public Works",
        referenceNumber: "CC/PWD/1998/104",
        fileSize: "2.1 MB",
        visibility: "Public",
        verified: true
      },
      {
        id: "DOC-03",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        name: "Permanent Occupancy Certificate",
        type: "Occupancy",
        issueDate: "1999-01-15",
        issuingAuthority: "Municipal Health & Safety Board",
        referenceNumber: "OC/GMC/1999/008",
        fileSize: "1.4 MB",
        visibility: "Public",
        verified: true
      },
      {
        id: "DOC-04",
        buildingId: "BLD-0001",
        buildingName: "Central Library & Civic Archive",
        name: "Structural Health Audit Report 2026",
        type: "Inspection",
        issueDate: "2026-03-16",
        issuingAuthority: "Third-Party Civil Engineers Council",
        referenceNumber: "AUD/2026/GZ-044",
        fileSize: "6.2 MB",
        visibility: "Internal",
        verified: true
      }
    ]
  },
  {
    id: "BLD-0002",
    name: "Metro Health Memorial Wing",
    location: "Noida, Uttar Pradesh",
    address: "Plot 8B, Institutional Zone, Sector 62",
    type: "Healthcare",
    constructionYear: 2011,
    approvalYear: 2009,
    completionYear: 2011,
    floors: 7,
    owner: "State Hospital Infrastructure Trust",
    lastRenovation: 2021,
    lastInspection: "2025-10-18",
    lastMaintenance: "2026-01-14",
    condition: "Fair",
    status: "Attention Required",
    structuralHealthScore: 78,
    maintenanceStatus: "Needs Attention",
    inspectionStatus: "Due Soon",
    riskRating: "Moderate",
    totalAreaSqFt: 92000,
    occupancyPermitNumber: "NOIDA/OCC/2011/871",
    description: "Seven-storey hospital clinical inpatient and pediatric wing. Fitted with specialized heavy diagnostic floors, medical gas pipelines, and dual emergency backup power lines.",
    sensorSessions: [INITIAL_SENSOR_SESSIONS[1]],
    lifecycle: [
      {
        id: "LC-201",
        year: 2009,
        phase: "Planning",
        event: "Medical Infrastructure Master Plan",
        description: "Clearance for 200-bed multispecialty expansion wing approved by state health directorate.",
        referenceDoc: "Noida-HSP-2009",
        inspectorOrAuthority: "State Medical Directorate"
      },
      {
        id: "LC-202",
        year: 2009,
        phase: "Approved",
        event: "Environmental & Pollution Clearances",
        description: "Bio-medical waste handling and deep basement foundation sanctions issued.",
        referenceDoc: "UPPCB-EIA-2009-88",
        inspectorOrAuthority: "Pollution Control Board"
      },
      {
        id: "LC-203",
        year: 2011,
        phase: "Constructed",
        event: "Construction & Commissioning",
        description: "Post-tensioned concrete slabs and isolation dampeners on Level 3 operating suites installed.",
        referenceDoc: "COMPL-2011-NOIDA",
        inspectorOrAuthority: "Noida Authority Civil Division"
      },
      {
        id: "LC-204",
        year: 2012,
        phase: "Occupied",
        event: "Public Inpatient Operations Begun",
        description: "Full clinical license issued; 24/7 casualty and critical care wards opened.",
        referenceDoc: "OCC-MED-2012",
        inspectorOrAuthority: "Chief Medical Officer"
      },
      {
        id: "LC-205",
        year: 2021,
        phase: "Renovated",
        event: "Oxygen Plant & ICU Retrofit",
        description: "Dedicated cryogenic medical liquid oxygen plant foundation installed and ventilator circuit lines reinforced.",
        referenceDoc: "COVID-INFRA-2021",
        inspectorOrAuthority: "Health Task Force"
      },
      {
        id: "LC-206",
        year: 2025,
        phase: "Inspected",
        event: "Specialized Mechanical & Fire Audit",
        description: "Inspection flagged secondary fire damper sluggishness in corridor shafts 3 and 4.",
        referenceDoc: "INSP-NOIDA-2025",
        inspectorOrAuthority: "State Fire Protection Agency"
      },
      {
        id: "LC-207",
        year: 2026,
        phase: "Current Status",
        event: "Attention Required — HVAC/Fire Action",
        description: "Building remains safe for occupancy but scheduled damper replacement and sealant repair required before Q3 2026.",
        referenceDoc: "REGISTRY-FLAGGED",
        inspectorOrAuthority: "Building DNA Platform"
      }
    ],
    inspections: [
      {
        id: "INSP-21",
        buildingId: "BLD-0002",
        buildingName: "Metro Health Memorial Wing",
        date: "2025-10-18",
        type: "Fire & Life Safety",
        inspector: "D. P. Sharma (District Fire Bureau)",
        result: "Attention Required",
        observations: "Main water curtains operational. However, 2 automatic smoke dampers in east stairwell stuck at 45 degree tilt.",
        actionRequired: "Replace actuator motors on smoke dampers within 45 days. Re-inspection required.",
        nextInspectionDate: "2026-05-15",
        instrumentReadings: {
          vibrationRms: 0.62,
          tiltAngleDeg: 0.09,
          ambientTempC: 22.8,
          relativeHumidityPct: 52,
          concreteMicrostrain: 195,
          deviceId: "PIN-001",
          statusNotice: "Recorded readings are within configured prototype thresholds."
        }
      },
      {
        id: "INSP-22",
        buildingId: "BLD-0002",
        buildingName: "Metro Health Memorial Wing",
        date: "2025-04-09",
        type: "Structural Integrity",
        inspector: "Larsen Structural Consultants",
        result: "Passed",
        observations: "Floor vibration criteria within ISO limits for sensitive ultrasound and MRI installations.",
        actionRequired: "Routine re-caulking of exterior acoustic curtain walling.",
        nextInspectionDate: "2027-04-09"
      }
    ],
    maintenance: [
      {
        id: "MNT-21",
        buildingId: "BLD-0002",
        buildingName: "Metro Health Memorial Wing",
        date: "2026-01-14",
        category: "Plumbing",
        description: "Medical gas pipeline valve inspection and vacuum pump oil change.",
        contractor: "Praxair Technical Services",
        cost: 95000,
        status: "Completed",
        nextCheckDate: "2026-07-14"
      },
      {
        id: "MNT-22",
        buildingId: "BLD-0002",
        buildingName: "Metro Health Memorial Wing",
        date: "2025-11-20",
        category: "Fire Safety",
        description: "Smoke damper actuator procurement and emergency lighting battery pack swap.",
        contractor: "Ceasefire Systems Ltd",
        cost: 72000,
        status: "In Progress",
        nextCheckDate: "2026-04-30"
      }
    ],
    documents: [
      {
        id: "DOC-21",
        buildingId: "BLD-0002",
        buildingName: "Metro Health Memorial Wing",
        name: "Clinical Wing Structural Blueprints",
        type: "Approval",
        issueDate: "2009-08-14",
        issuingAuthority: "NOIDA Authority",
        referenceNumber: "NOIDA/CIV/2009/982",
        fileSize: "7.1 MB",
        visibility: "Public",
        verified: true
      },
      {
        id: "DOC-22",
        buildingId: "BLD-0002",
        buildingName: "Metro Health Memorial Wing",
        name: "Hospital Grade Occupancy Sanction",
        type: "Occupancy",
        issueDate: "2011-12-04",
        issuingAuthority: "District Health Administration",
        referenceNumber: "MED/OCC/11/043",
        fileSize: "3.3 MB",
        visibility: "Public",
        verified: true
      }
    ]
  },
  {
    id: "BLD-0003",
    name: "Rajpath Commerce Tower",
    location: "New Delhi, Delhi NCR",
    address: "24 Kasturba Gandhi Marg, Connaught Place Outer Ring",
    type: "Commercial",
    constructionYear: 2004,
    approvalYear: 2002,
    completionYear: 2004,
    floors: 14,
    owner: "Vanguard Asset Management / Private REIT",
    lastRenovation: 2023,
    lastInspection: "2026-01-22",
    lastMaintenance: "2026-02-04",
    condition: "Good",
    status: "Good",
    structuralHealthScore: 89,
    maintenanceStatus: "Good",
    inspectionStatus: "Up to Date",
    riskRating: "Low",
    totalAreaSqFt: 175000,
    occupancyPermitNumber: "NDMC/BPS/2004/1109",
    description: "Fourteen-floor commercial high-rise with double-glazed curtain walls, 3 levels of subterranean parking, and LEED Gold equivalent HVAC modernization completed in 2023.",
    lifecycle: [
      {
        id: "LC-301",
        year: 2002,
        phase: "Approved",
        event: "High-Rise Clearance Issued",
        description: "Sanctioned by New Delhi Municipal Council (NDMC) High-Rise Building Committee.",
        referenceDoc: "NDMC-HR-2002-14",
        inspectorOrAuthority: "NDMC Chief Architect"
      },
      {
        id: "LC-302",
        year: 2004,
        phase: "Constructed",
        event: "Core & Shell Completion",
        description: "Deep diaphragm wall construction and composite steel-concrete core erected.",
        referenceDoc: "COMPL-NDMC-2004",
        inspectorOrAuthority: "NDMC Civil Engineering Wing"
      },
      {
        id: "LC-303",
        year: 2005,
        phase: "Occupied",
        event: "Tenancy Occupancy Begun",
        description: "Occupancy permit granted for financial services and consulting firms.",
        referenceDoc: "OCC-2005-09",
        inspectorOrAuthority: "NDMC"
      },
      {
        id: "LC-304",
        year: 2016,
        phase: "Renovated",
        event: "Elevator Modernization",
        description: "Six high-speed traction elevators upgraded to regenerative drive systems.",
        referenceDoc: "OTIS-MOD-2016",
        inspectorOrAuthority: "Elevator Inspectorate"
      },
      {
        id: "LC-305",
        year: 2023,
        phase: "Renovated",
        event: "Facade & Chiller Plant Retrofit",
        description: "Low-E double glazing replacement on south-facing facade and magnetic levitation chiller plant installed.",
        referenceDoc: "GREEN-MOD-2023",
        inspectorOrAuthority: "Bureau of Energy Efficiency"
      },
      {
        id: "LC-306",
        year: 2026,
        phase: "Inspected",
        event: "Comprehensive Annual Safety Certification",
        description: "Lift safety, fire pressurization stairs, and facade integrity certified without defect.",
        referenceDoc: "NDMC-CERT-2026",
        inspectorOrAuthority: "NDMC Building Inspection Bureau"
      }
    ],
    inspections: [
      {
        id: "INSP-31",
        buildingId: "BLD-0003",
        buildingName: "Rajpath Commerce Tower",
        date: "2026-01-22",
        type: "Structural Integrity",
        inspector: "SGS India Structural Services",
        result: "Passed",
        observations: "Basement retaining walls intact; ground water sump pumps cycling correctly.",
        actionRequired: "Maintain routine pump lubricant replacement schedules.",
        nextInspectionDate: "2027-01-22"
      }
    ],
    maintenance: [
      {
        id: "MNT-31",
        buildingId: "BLD-0003",
        buildingName: "Rajpath Commerce Tower",
        date: "2026-02-04",
        category: "General",
        description: "Biannual high-rise facade cleaning, spider-arm silicone sealant inspection.",
        contractor: "Apex Rope Access Ltd",
        cost: 210000,
        status: "Completed",
        nextCheckDate: "2026-08-05"
      }
    ],
    documents: [
      {
        id: "DOC-31",
        buildingId: "BLD-0003",
        buildingName: "Rajpath Commerce Tower",
        name: "High-Rise Building Approval Certificate",
        type: "Approval",
        issueDate: "2002-06-18",
        issuingAuthority: "New Delhi Municipal Council",
        referenceNumber: "NDMC/CA/2002/105",
        fileSize: "8.4 MB",
        visibility: "Public",
        verified: true
      }
    ]
  },
  {
    id: "BLD-0004",
    name: "Surya Vihar Complex — Tower B",
    location: "Faridabad, Haryana",
    address: "Old Delhi-Mathura Road, Sector 21D",
    type: "Residential",
    constructionYear: 1989,
    approvalYear: 1987,
    completionYear: 1989,
    floors: 11,
    owner: "Surya Vihar Apartment Owners Association",
    lastRenovation: 2012,
    lastInspection: "2024-06-11",
    lastMaintenance: "2025-11-15",
    condition: "Critical",
    status: "Critical",
    structuralHealthScore: 64,
    maintenanceStatus: "Needs Attention",
    inspectionStatus: "Overdue",
    riskRating: "Elevated",
    totalAreaSqFt: 86000,
    occupancyPermitNumber: "HUDA/FB/1989/302",
    description: "Eleven-storey residential tower housing 88 apartment units. Built in 1989. Exhibits structural concrete carbonation, basement rebar corrosion due to prolonged subsoil seepage, and overdue statutory re-inspection.",
    lifecycle: [
      {
        id: "LC-401",
        year: 1987,
        phase: "Approved",
        event: "Group Housing Scheme Sanction",
        description: "Sanctioned by Haryana Urban Development Authority (HUDA).",
        referenceDoc: "HUDA-SANCT-87",
        inspectorOrAuthority: "HUDA Town Planner"
      },
      {
        id: "LC-402",
        year: 1989,
        phase: "Constructed",
        event: "Tower B Construction Finished",
        description: "RCC framed structure with brick infill walls. Handed over to original developer society.",
        referenceDoc: "HUDA-CC-1989",
        inspectorOrAuthority: "HUDA Engineering Wing"
      },
      {
        id: "LC-403",
        year: 1990,
        phase: "Occupied",
        event: "Resident Association Move-in",
        description: "Residential occupancy granted for all 88 dwelling units.",
        referenceDoc: "OCC-1990-88",
        inspectorOrAuthority: "Municipal Corporation Faridabad"
      },
      {
        id: "LC-404",
        year: 2012,
        phase: "Renovated",
        event: "External Plaster Repair",
        description: "Exterior plaster patching and acrylic weather-coat paint applied.",
        referenceDoc: "RWA-MAINT-2012",
        inspectorOrAuthority: "Resident Association"
      },
      {
        id: "LC-405",
        year: 2024,
        phase: "Inspected",
        event: "Structural Audit by IIT Roorkee Alumni Cell",
        description: "Audit detected localized concrete spalling on 6 stilt parking columns and carbonation depth exceeding 35mm.",
        referenceDoc: "AUDIT-CRIT-2024",
        inspectorOrAuthority: "Structural Forensics Lab"
      }
    ],
    inspections: [
      {
        id: "INSP-41",
        buildingId: "BLD-0004",
        buildingName: "Surya Vihar Complex — Tower B",
        date: "2024-06-11",
        type: "Structural Integrity",
        inspector: "Dr. K. N. Sen (Structural Forensic Consultant)",
        result: "Critical",
        observations: "Spalling exposing corroded longitudinal rebar in Columns C4, C7, C9 in stilt level. Water seepage from overhead tanks causing continuous dampness.",
        actionRequired: "Immediate micro-concreting jacketing of 6 columns and waterproofing of overhead tank slab within 90 days. Mandatory re-audit.",
        nextInspectionDate: "2024-12-11"
      }
    ],
    maintenance: [
      {
        id: "MNT-41",
        buildingId: "BLD-0004",
        buildingName: "Surya Vihar Complex — Tower B",
        date: "2025-03-02",
        category: "Plumbing",
        description: "Temporary scaffolding and bypass piping for leaking overhead supply line.",
        contractor: "Shree Ram Sanitary Works",
        cost: 38000,
        status: "Completed",
        nextCheckDate: "2025-09-01"
      },
      {
        id: "MNT-42",
        buildingId: "BLD-0004",
        buildingName: "Surya Vihar Complex — Tower B",
        date: "2025-11-15",
        category: "Structural",
        description: "Tender floating and contractor selection for structural column jacketing.",
        contractor: "Pending Final Association Vote",
        cost: 850000,
        status: "Scheduled",
        nextCheckDate: "2026-04-01"
      }
    ],
    documents: [
      {
        id: "DOC-41",
        buildingId: "BLD-0004",
        buildingName: "Surya Vihar Complex — Tower B",
        name: "Original Group Housing Sanction (1987)",
        type: "Approval",
        issueDate: "1987-05-19",
        issuingAuthority: "HUDA",
        referenceNumber: "HUDA/TP/1987/611",
        fileSize: "5.2 MB",
        visibility: "Public",
        verified: true
      }
    ]
  },
  {
    id: "BLD-0005",
    name: "Municipal Water Treatment & Control Centre",
    location: "Greater Noida, Uttar Pradesh",
    address: "Sector Techzone 4, Knowledge Corridor",
    type: "Government",
    constructionYear: 2017,
    approvalYear: 2015,
    completionYear: 2017,
    floors: 4,
    owner: "Greater Noida Industrial Development Authority (GNIDA)",
    lastRenovation: null,
    lastInspection: "2026-02-18",
    lastMaintenance: "2026-01-20",
    condition: "Good",
    status: "Good",
    structuralHealthScore: 95,
    maintenanceStatus: "Good",
    inspectionStatus: "Up to Date",
    riskRating: "Low",
    totalAreaSqFt: 64000,
    occupancyPermitNumber: "GNIDA/UTL/2017/094",
    description: "Four-storey reinforced concrete utility and telemetry monitoring facility. Houses central SCADA water distribution command, chemical testing labs, and 12 MLD water clarification pumping station.",
    lifecycle: [
      {
        id: "LC-501",
        year: 2015,
        phase: "Approved",
        event: "Utility Infrastructure Clearance",
        description: "Approved as part of Phase 2 urban water management scheme.",
        referenceDoc: "GNIDA-WTR-2015",
        inspectorOrAuthority: "GNIDA Planning Wing"
      },
      {
        id: "LC-502",
        year: 2017,
        phase: "Constructed",
        event: "Water Tight Concrete Tanks & Control Core",
        description: "Sulfate-resistant cement (SRC) construction with polyurethane coatings on wet wells.",
        referenceDoc: "GNIDA-CC-2017",
        inspectorOrAuthority: "Senior Project Engineer (Water)"
      }
    ],
    inspections: [
      {
        id: "INSP-51",
        buildingId: "BLD-0005",
        buildingName: "Municipal Water Treatment & Control Centre",
        date: "2026-02-18",
        type: "Structural Integrity",
        inspector: "Er. Arvind Srivastava (GNIDA Technical Panel)",
        result: "Passed",
        observations: "Concrete treatment reservoirs show no hydraulic seepage. Expansion joints elastic and clean.",
        actionRequired: "None. Structure in exceptional state.",
        nextInspectionDate: "2027-02-18"
      }
    ],
    maintenance: [
      {
        id: "MNT-51",
        buildingId: "BLD-0005",
        buildingName: "Municipal Water Treatment & Control Centre",
        date: "2026-01-20",
        category: "Plumbing",
        description: "Intake suction manifold impeller dynamic balancing and mechanical shaft seal replacement.",
        contractor: "Kirloskar Brothers Service Wing",
        cost: 180000,
        status: "Completed",
        nextCheckDate: "2027-01-20"
      }
    ],
    documents: [
      {
        id: "DOC-51",
        buildingId: "BLD-0005",
        buildingName: "Municipal Water Treatment & Control Centre",
        name: "Municipal Infrastructure Sanction",
        type: "Approval",
        issueDate: "2015-10-12",
        issuingAuthority: "Greater Noida Authority",
        referenceNumber: "GNIDA/ENG/2015/419",
        fileSize: "4.1 MB",
        visibility: "Public",
        verified: true
      }
    ]
  }
];
