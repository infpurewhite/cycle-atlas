import type {
  HormoneId,
  HormoneTrend,
  Locale,
  MucusStage,
  OrganId,
  PhaseId,
  ScenarioId,
  ViewMode,
} from '../types/cycle';
import type { TourStepId } from '../data/tourSteps';

export interface TranslationBundle {
  app: {
    title: string;
    subtitle: string;
    dayPrefix: string;
    dayOf: string;
    ovulationShort: string;
    fertileWindow: string;
    implantedBadge: string;
    aboutButton: string;
    tourButton: string;
    resumeTour: string;
    labelsOn: string;
    labelsOff: string;
    resetView: string;
    play: string;
    pause: string;
    cycleLengthLabel: string;
    decreaseCycleLength: string;
    increaseCycleLength: string;
    daysUnit: string;
    overview: string;
    speed: string;
    webglFallbackTitle: string;
    webglFallbackBody: string;
  };
  scenarios: Record<
    ScenarioId,
    { label: string; shortLabel: string; description: string }
  >;
  viewModes: Record<ViewMode, string>;
  phases: Record<
    PhaseId,
    {
      name: string;
      shortName: string;
      badge: string;
      summary: string;
      overlapNote?: string;
    }
  >;
  fertilizationLutealSummary: string;
  hormones: Record<
    HormoneId,
    {
      name: string;
      shortName: string;
      role: string;
      phaseCallouts: Record<PhaseId, string>;
      fertilizationCallout: string;
    }
  >;
  bbt: {
    name: string;
    shortName: string;
    toggleLabel: string;
    baselineNote: string;
    elevatedNote: string;
    fertilizationNote: string;
  };
  trends: Record<HormoneTrend, string>;
  organs: Record<
    OrganId,
    {
      name: string;
      medicalTerm: string;
      phases: Record<PhaseId, string>;
      fertilizationLuteal: string;
    }
  >;
  endometriumCloseup: {
    title: string;
    thicknessLabel: string;
    layers: {
      functional: string;
      basal: string;
      myometrium: string;
      vessels: string;
      glands: string;
      blastocyst: string;
    };
    captions: Record<PhaseId, string>;
    fertilizationCaption: string;
  };
  mucus: Record<
    MucusStage,
    {
      title: string;
      texture: string;
      fertilityCue: string;
    }
  >;
  cues: {
    sectionTitle: string;
    disclaimerNote: string;
    ovaryStatusTitle: string;
    follicleGrowing: string;
    ovulationNow: string;
    corpusLuteumActive: string;
    corpusAlbicansFading: string;
    corpusLuteumSustained: string;
    mucusTitle: string;
    bbtTitle: string;
    byPhase: Record<PhaseId, string[]>;
    fertilizationLuteal: string[];
  };
  tour: {
    stepLabel: string;
    back: string;
    next: string;
    finish: string;
    close: string;
    steps: Record<TourStepId, { title: string; body: string }>;
  };
  disclaimer: {
    title: string;
    paragraphs: string[];
    variationTitle: string;
    variationBody: string;
    close: string;
  };
  chart: {
    title: string;
    hint: string;
    hormoneHighlightPrefix: string;
    clickToPin: string;
    ovulationMarker: string;
    implantationMarker: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationBundle> = {
  en: {
    app: {
      title: 'Cycle Atlas',
      subtitle: 'Interactive Body Literacy & 3D Anatomy',
      dayPrefix: 'Day',
      dayOf: 'of',
      ovulationShort: 'Ov ~D',
      fertileWindow: 'Fertile Window',
      implantedBadge: 'Implantation Active',
      aboutButton: 'About & Medical Note',
      tourButton: 'Guided Tour',
      resumeTour: 'Tour',
      labelsOn: 'Labels On',
      labelsOff: 'Labels Off',
      resetView: 'Reset View',
      play: 'Play cycle',
      pause: 'Pause cycle',
      cycleLengthLabel: 'Cycle Length',
      decreaseCycleLength: 'Decrease cycle length',
      increaseCycleLength: 'Increase cycle length',
      daysUnit: 'days',
      overview: 'Overview',
      speed: 'Speed',
      webglFallbackTitle: '3D View Unavailable',
      webglFallbackBody:
        'Your browser or device could not initialize WebGL. All synchronized hormone charts, endometrial layers, and phase explanations remain fully interactive.',
    },
    scenarios: {
      standard: {
        label: 'Standard Cycle',
        shortLabel: 'Standard',
        description:
          'No fertilization occurs; hormones dip at the end of the luteal phase and the uterine lining sheds to begin a fresh cycle.',
      },
      fertilization: {
        label: 'What if? Fertilization',
        shortLabel: 'Fertilization',
        description:
          'A fertilized egg travels down the tube and implants around a week after ovulation, keeping progesterone high and pausing shedding.',
      },
    },
    viewModes: {
      cutaway: 'Cutaway',
      exterior: 'Exterior',
      xray: 'X-Ray',
    },
    phases: {
      menstrual: {
        name: 'Menstrual Phase',
        shortName: 'Menstrual',
        badge: 'Renewal & Shedding',
        summary:
          'Low progesterone and estrogen signal the uterus to release its cushioned top lining, starting Day 1 of a new cycle.',
        overlapNote:
          'Meanwhile, a gentle rise in FSH is already waking up a fresh group of follicles inside the ovary.',
      },
      follicular: {
        name: 'Follicular Phase',
        shortName: 'Follicular',
        badge: 'Building & Maturing',
        summary:
          'One dominant follicle grows inside the ovary and sends out rising estrogen, rebuilding a fresh uterine lining and thin stretchy cervical fluid.',
      },
      ovulation: {
        name: 'Ovulation',
        shortName: 'Ovulation',
        badge: 'Egg Release',
        summary:
          'A sharp LH surge prompts the mature follicle to release an egg, which gentle finger-like fimbriae sweep into the fallopian tube.',
      },
      luteal: {
        name: 'Luteal Phase',
        shortName: 'Luteal',
        badge: 'Nourishing & Warming',
        summary:
          'The empty follicle transforms into the golden corpus luteum, releasing progesterone to warm body temperature and make the uterine lining plush.',
      },
    },
    fertilizationLutealSummary:
      'After fertilization, the dividing cluster implants into the plush lining (~7 days post-ovulation), signaling the corpus luteum to keep producing progesterone and estrogen.',
    hormones: {
      estrogen: {
        name: 'Estrogen (Estradiol)',
        shortName: 'Estrogen',
        role: 'Rebuilds the uterine lining, opens the cervix slightly, and creates clear stretchy cervical mucus before ovulation.',
        phaseCallouts: {
          menstrual:
            'Estrogen sits low during your period, allowing the uterus to clear the previous cycle’s lining.',
          follicular:
            'Rising estrogen thickens the endometrium and turns cervical mucus slippery and sperm-friendly.',
          ovulation:
            'Peak estrogen right before ovulation triggers the brain’s LH surge and opens the cervix slightly.',
          luteal:
            'Moderate estrogen teams up with progesterone to keep the cushioned lining stable and nourished.',
        },
        fertilizationCallout:
          'Steady rising estrogen supports blood flow and uterine growth as the implanted embryo settles in.',
      },
      progesterone: {
        name: 'Progesterone',
        shortName: 'Progesterone',
        role: 'Transforms the lining into a warm, nutrient-rich cushion after ovulation and raises basal body temperature.',
        phaseCallouts: {
          menstrual:
            'Low progesterone lets the spiral blood vessels relax and release the functional uterine lining.',
          follicular:
            'Progesterone stays quiet before ovulation so the lining can grow cleanly without sealing shut.',
          ovulation:
            'Progesterone begins nudging upward just as the egg releases, preparing the luteal transition.',
          luteal:
            'Progesterone peaks from the corpus luteum, making the lining spongy, raising BBT, and thickening cervical mucus.',
        },
        fertilizationCallout:
          'Sustained high progesterone prevents shedding and nurtures the newly implanted embryo.',
      },
      fsh: {
        name: 'FSH (Follicle-Stimulating)',
        shortName: 'FSH',
        role: 'Signals the ovaries early in the cycle to wake up and mature fluid-filled follicles.',
        phaseCallouts: {
          menstrual:
            'An early nudge of FSH gently recruits a small cohort of resting follicles inside the ovary.',
          follicular:
            'FSH helps follicles grow until one dominant leader takes over and produces estrogen.',
          ovulation:
            'A brief secondary FSH pulse accompanies the LH surge right as the egg releases.',
          luteal:
            'FSH rests quietly at low levels while progesterone keeps new follicles from maturing too early.',
        },
        fertilizationCallout:
          'FSH stays deeply quiet so the body pauses new egg recruitment during early pregnancy.',
      },
      lh: {
        name: 'LH (Luteinizing Hormone)',
        shortName: 'LH',
        role: 'Delivers a rapid mid-cycle spike that triggers the mature follicle to open and release its egg.',
        phaseCallouts: {
          menstrual:
            'LH stays calm at baseline while the uterus completes its menstrual refresh.',
          follicular:
            'LH waits quietly until estrogen climbs high enough to trigger the mid-cycle surge.',
          ovulation:
            'The dramatic LH surge loosens the dominant follicle wall and triggers egg release within ~24–36 hours.',
          luteal:
            'After ovulation, LH returns to baseline while the remnant follicle forms the corpus luteum.',
        },
        fertilizationCallout:
          'LH remains quiet; embryo-derived signals take over the job of supporting the corpus luteum.',
      },
    },
    bbt: {
      name: 'Basal Body Temp (BBT)',
      shortName: 'BBT Temp',
      toggleLabel: 'Show Temp (BBT)',
      baselineNote: 'Cooler follicular baseline before ovulation',
      elevatedNote: 'Shifted ~0.4°C higher by luteal progesterone',
      fertilizationNote: 'Remains warmly elevated with sustained progesterone',
    },
    trends: {
      low: 'Low',
      rising: 'Rising',
      peak: 'Peak',
      steady: 'Steady',
      falling: 'Falling',
    },
    organs: {
      uterus: {
        name: 'Uterus',
        medicalTerm: 'Myometrium (muscular wall)',
        phases: {
          menstrual:
            'Gentle wave-like muscle contractions help release menstrual fluid smoothly from the uterine cavity.',
          follicular:
            'The muscular wall stays calm and relaxed while the inner lining quietly rebuilds.',
          ovulation:
            'Soft upward muscle tone helps guide sperm and fluid movement through the cavity.',
          luteal:
            'Progesterone keeps the smooth muscle deeply relaxed so a potential embryo can rest undisturbed.',
        },
        fertilizationLuteal:
          'Warm, relaxed, and increasingly rich with blood flow, the uterus safely houses the implanted blastocyst.',
      },
      endometrium: {
        name: 'Uterine Lining',
        medicalTerm: 'Endometrium',
        phases: {
          menstrual:
            'The upper functional layer sheds gradually down to a thin ~2–3 mm base while the permanent basal layer stays intact to rebuild.',
          follicular:
            'Driven by rising estrogen, cells, tiny glands, and fresh blood vessels rapidly regrow the lining.',
          ovulation:
            'Now thick (~10 mm) with healthy blood supply, the lining is poised to shift from growing to nourishing.',
          luteal:
            'Progesterone coils the spiral arteries and fills glands with glycogen nutrients—creating a plush, spongy cushion.',
        },
        fertilizationLuteal:
          'Instead of breaking down, the plush ~14+ mm lining embraces and nourishes the implanting blastocyst.',
      },
      ovary: {
        name: 'Ovaries',
        medicalTerm: 'Follicles & Corpus Luteum',
        phases: {
          menstrual:
            'Even while bleeding begins, several tiny resting follicles wake up in response to early FSH.',
          follicular:
            'One dominant follicle swells toward ~20 mm, filled with fluid and a maturing microscopic egg while producing estrogen.',
          ovulation:
            'The bulging follicle opens gently at the ovary surface, releasing the egg into the waiting tube.',
          luteal:
            'The empty follicle folds into the golden corpus luteum—a temporary hormone gland making progesterone before fading if unfertilized.',
        },
        fertilizationLuteal:
          'The golden corpus luteum stays bright and active instead of fading, continuously supplying progesterone.',
      },
      fallopian: {
        name: 'Fallopian Tubes',
        medicalTerm: 'Oviducts & Fimbriae',
        phases: {
          menstrual:
            'The tubes and delicate finger-like fimbriae rest quietly beside each ovary.',
          follicular:
            'Rising estrogen gently increases fluid flow and prepares tiny hair-like cilia lining the tube.',
          ovulation:
            'Sweeping fimbriae cradle the ovary surface to catch the released egg and guide it inside.',
          luteal:
            'Tiny rhythmic cilia carry the egg toward the uterus (dissolving gently within ~24 hours if unfertilized).',
        },
        fertilizationLuteal:
          'Following fertilization in the outer tube, the dividing cluster travels smoothly for ~5–6 days into the uterine cavity.',
      },
      cervix: {
        name: 'Cervix',
        medicalTerm: 'Cervical canal & mucus',
        phases: {
          menstrual:
            'Lower and slightly open, allowing menstrual flow to pass comfortably downward.',
          follicular:
            'As estrogen climbs, the cervix softens, lifts slightly, and produces clearer, stretchier fluid.',
          ovulation:
            'High, soft, and slightly open with slippery egg-white mucus that nourishes and guides sperm upward.',
          luteal:
            'Progesterone firms and lowers the cervix while thickening mucus into a protective barrier.',
        },
        fertilizationLuteal:
          'Firmly closed with a thick, protective mucus seal keeping the uterine environment sheltered.',
      },
    },
    endometriumCloseup: {
      title: 'Endometrial Lining Close-Up',
      thicknessLabel: 'Thickness',
      layers: {
        functional: 'Functional layer (sheds & rebuilds)',
        basal: 'Basal layer (permanent base)',
        myometrium: 'Muscular wall',
        vessels: 'Spiral vessels',
        glands: 'Nutrient glands',
        blastocyst: 'Implanted blastocyst',
      },
      captions: {
        menstrual:
          'Top functional layer releases smoothly while the basal layer waits ready to regrow.',
        follicular:
          'Straight glands and new blood vessels rapidly rebuild the functional layer under estrogen.',
        ovulation:
          'Rich, ~10 mm velvet-like tissue reaches readiness to transition into a nurturing cushion.',
        luteal:
          'Spiral vessels coil and secretory glands swell with nutrients under progesterone.',
      },
      fertilizationCaption:
        'A tiny cluster of cells (blastocyst) nestles into the nutrient-rich ~14+ mm lining.',
    },
    mucus: {
      menstrual: {
        title: 'Menstrual Flow',
        texture: 'Blood & shed tissue',
        fertilityCue: 'Very low fertility — lining refreshing',
      },
      dry: {
        title: 'Dry / Minimal',
        texture: 'Little to no noticeable fluid',
        fertilityCue: 'Low fertility — early follicular phase',
      },
      creamy: {
        title: 'Creamy / Lotion-like',
        texture: 'Smooth, cloudy, moist',
        fertilityCue: 'Approaching fertile window as estrogen climbs',
      },
      eggwhite: {
        title: 'Clear & Stretchy',
        texture: 'Slippery, raw egg-white consistency',
        fertilityCue: 'Peak fertile window — sperm-friendly fluid',
      },
      thick: {
        title: 'Thick / Sticky',
        texture: 'Opaque, dense protective plug',
        fertilityCue: 'Post-ovulation — progesterone seals the cervix',
      },
    },
    cues: {
      sectionTitle: 'What You Might Notice',
      disclaimerNote: 'Common patterns — every body feels cycles differently.',
      ovaryStatusTitle: 'Ovary & Egg',
      follicleGrowing: 'Growing follicle (~{mm} mm)',
      ovulationNow: 'Egg releasing into tube (~{mm} mm)',
      corpusLuteumActive: 'Golden corpus luteum active',
      corpusAlbicansFading: 'Corpus luteum gradually fading',
      corpusLuteumSustained: 'Corpus luteum sustained & bright',
      mucusTitle: 'Cervical Fluid',
      bbtTitle: 'Basal Temp',
      byPhase: {
        menstrual: [
          'Lower belly cramps or warmth as the uterus releases its lining',
          'Lower physical energy and a natural desire for rest',
          'Breast tenderness and bloating ease as progesterone drops',
        ],
        follicular: [
          'Steadier energy, clearer focus, and upbeat mood as estrogen rises',
          'Skin often feels calmer and hydration balances out',
          'Gradually noticing wetter or creamier cervical fluid',
        ],
        ovulation: [
          'Clear, stretchy egg-white cervical fluid and higher sensory sensitivity',
          'Possible light one-sided pelvic twinge (mittelschmerz)',
          'Subtle dip followed by a next-day rise in resting body temperature',
        ],
        luteal: [
          'Slightly warmer resting body temperature (~0.4°C / 0.7°F shift)',
          'Fuller or tender breasts, gentler energy, or appetite shifts',
          'Pre-period mood sensitivity if progesterone drops late in the phase',
        ],
      },
      fertilizationLuteal: [
        'Resting body temperature stays warmly elevated past 14 days',
        'Continued breast fullness, tiredness, or mild pelvic fullness',
        'No menstrual bleeding begins because progesterone stays high',
      ],
    },
    tour: {
      stepLabel: 'Step',
      back: 'Back',
      next: 'Next',
      finish: 'Explore Freely',
      close: 'Close tour',
      steps: {
        menstrualReset: {
          title: 'Day 1–5: The Gentle Reset',
          body: 'When progesterone drops at the end of an unfertilized cycle, the uterine lining sheds cleanly—while the permanent basal layer stays intact to rebuild.',
        },
        fshRecruits: {
          title: 'Early Follicular: FSH Wakes Follicles',
          body: 'Notice the green FSH wave: it encourages several fluid-filled follicles inside the ovary to start growing, until one leader steps ahead.',
        },
        estrogenBuilds: {
          title: 'Late Follicular: Estrogen Rebuilds',
          body: 'As the dominant follicle matures, it releases estrogen (coral), thickening the uterine lining from ~2 mm to ~10 mm and creating stretchy fertile mucus.',
        },
        lhOvulation: {
          title: 'Mid-Cycle: The LH Surge & Ovulation',
          body: 'Peak estrogen triggers a dramatic amber LH spike. Around 24–36 hours later, the follicle releases an egg and delicate fimbriae sweep it into the tube.',
        },
        progesteroneLuteal: {
          title: 'Luteal Phase: Progesterone Cushions',
          body: 'The empty follicle turns into the golden corpus luteum, flooding the body with violet progesterone to warm basal temp and enrich the velvety lining.',
        },
        theFork: {
          title: 'The Fork in the Road: What If?',
          body: 'Switch to Fertilization to see implantation (~7 days post-ovulation): the corpus luteum stays active, progesterone climbs, and the lining nurtures instead of shedding.',
        },
      },
    },
    disclaimer: {
      title: 'About Cycle Atlas',
      paragraphs: [
        'Cycle Atlas is an interactive educational visual designed to build everyday body literacy around the menstrual cycle, hormones, and reproductive anatomy.',
        'Hormone curves, endometrial thickness in millimeters, and body cues represent typical textbook patterns rather than diagnostic measurements for any individual.',
        'This tool is for learning and conversation only and is not a substitute for personalized medical care, fertility planning, or clinical advice.',
      ],
      variationTitle: 'Why cycles vary in length (21–35 days)',
      variationBody:
        'Using the Cycle Length slider shows an important real-world pattern: the time from ovulation to your next period (the luteal phase) usually stays close to ~14 days, while shorter or longer cycles happen mostly because the follicular phase takes fewer or more days to mature an egg.',
      close: 'Got it',
    },
    chart: {
      title: 'Hormones & Body Temp Across the Cycle',
      hint: 'Drag anywhere on the chart to scrub days • Hover a hormone to highlight target organs',
      hormoneHighlightPrefix: 'Spotlight:',
      clickToPin: 'Click to pin',
      ovulationMarker: 'Ovulation',
      implantationMarker: 'Implantation',
    },
  },
  es: {
    app: {
      title: 'Atlas del Ciclo',
      subtitle: 'Anatomía 3D y Educación Corporal Interactiva',
      dayPrefix: 'Día',
      dayOf: 'de',
      ovulationShort: 'Ov ~D',
      fertileWindow: 'Ventana fértil',
      implantedBadge: 'Implantación activa',
      aboutButton: 'Nota educativa',
      tourButton: 'Recorrido guiado',
      resumeTour: 'Guía',
      labelsOn: 'Etiquetas sí',
      labelsOff: 'Etiquetas no',
      resetView: 'Centrar 3D',
      play: 'Reproducir ciclo',
      pause: 'Pausar ciclo',
      cycleLengthLabel: 'Duración del ciclo',
      decreaseCycleLength: 'Reducir duración del ciclo',
      increaseCycleLength: 'Aumentar duración del ciclo',
      daysUnit: 'días',
      overview: 'Vista general',
      speed: 'Velocidad',
      webglFallbackTitle: 'Vista 3D no disponible',
      webglFallbackBody:
        'Tu navegador no pudo iniciar WebGL. Todas las gráficas hormonales, el corte del endometrio y las explicaciones siguen completamente interactivas.',
    },
    scenarios: {
      standard: {
        label: 'Ciclo estándar',
        shortLabel: 'Estándar',
        description:
          'No ocurre fecundación; las hormonas descienden al final de la fase lútea y el endometrio se desprende para iniciar un ciclo nuevo.',
      },
      fertilization: {
        label: '¿Y si hay fecundación?',
        shortLabel: 'Fecundación',
        description:
          'Un óvulo fecundado viaja por la trompa y se implanta ~7 días tras ovular, manteniendo la progesterona alta y evitando el sangrado.',
      },
    },
    viewModes: {
      cutaway: 'Corte',
      exterior: 'Exterior',
      xray: 'Rayos X',
    },
    phases: {
      menstrual: {
        name: 'Fase menstrual',
        shortName: 'Menstrual',
        badge: 'Renovación y sangrado',
        summary:
          'La caída de progesterona y estrógeno indica al útero que libere su capa superficial, marcando el Día 1 de un nuevo ciclo.',
        overlapNote:
          'Al mismo tiempo, un suave aumento de FSH ya comienza a despertar nuevos folículos en el ovario.',
      },
      follicular: {
        name: 'Fase folicular',
        shortName: 'Folicular',
        badge: 'Crecimiento y maduración',
        summary:
          'Un folículo dominante crece en el ovario y libera estrógeno creciente, reconstruyendo el endometrio y fluidificando el moco cervical.',
      },
      ovulation: {
        name: 'Ovulación',
        shortName: 'Ovulación',
        badge: 'Liberación del óvulo',
        summary:
          'Un pico rápido de LH hace que el folículo maduro libere el óvulo, recogido suavemente por las fimbrias de la trompa de Falopio.',
      },
      luteal: {
        name: 'Fase lútea',
        shortName: 'Lútea',
        badge: 'Nutrición y calidez',
        summary:
          'El folículo vacío se transforma en el cuerpo lúteo dorado, produciendo progesterona para elevar la temperatura basal y volver esponjoso al endometrio.',
      },
    },
    fertilizationLutealSummary:
      'Tras la fecundación, el blastocisto se implanta en el endometrio (~7 días tras ovular), indicando al cuerpo lúteo que siga produciendo progesterona y estrógeno.',
    hormones: {
      estrogen: {
        name: 'Estrógeno (Estradiol)',
        shortName: 'Estrógeno',
        role: 'Reconstruye el endometrio, entreabre suavemente el cuello uterino y produce moco cervical transparente y elástico.',
        phaseCallouts: {
          menstrual:
            'El estrógeno está bajo durante la regla, permitiendo que el útero renueve el revestimiento del ciclo previo.',
          follicular:
            'El estrógeno creciente engrosa el endometrio y vuelve el flujo cervical resbaladizo y fértil.',
          ovulation:
            'El pico de estrógeno previo a ovular activa el disparo de LH y abre ligeramente el cuello uterino.',
          luteal:
            'Un nivel moderado de estrógeno acompaña a la progesterona para nutrir y estabilizar el revestimiento uterino.',
        },
        fertilizationCallout:
          'El estrógeno en ascenso continuo favorece el flujo sanguíneo y acompaña el crecimiento uterino inicial.',
      },
      progesterone: {
        name: 'Progesterona',
        shortName: 'Progesterona',
        role: 'Vuelve el endometrio cálido y rico en nutrientes tras ovular y eleva la temperatura corporal basal.',
        phaseCallouts: {
          menstrual:
            'La baja progesterona permite que los vasos espirales se relajen y liberen la capa funcional del endometrio.',
          follicular:
            'La progesterona permanece tranquila antes de ovular para que el endometrio crezca sin cerrarse aún.',
          ovulation:
            'La progesterona empieza a subir suavemente al liberarse el óvulo, preparando la transición lútea.',
          luteal:
            'La progesterona del cuerpo lúteo alcanza su punto alto, esponja el endometrio, eleva la temperatura y espesa el moco cervical.',
        },
        fertilizationCallout:
          'La progesterona alta sostenida evita la menstruación y nutre al embrión recién implantado.',
      },
      fsh: {
        name: 'FSH (Foliculoestimulante)',
        shortName: 'FSH',
        role: 'Envía la señal temprana al ovario para despertar y madurar un grupo de folículos.',
        phaseCallouts: {
          menstrual:
            'Un impulso inicial de FSH recluta suavemente varios folículos en reposo dentro del ovario.',
          follicular:
            'La FSH impulsa el crecimiento folicular hasta que un folículo líder toma la delantera y genera estrógeno.',
          ovulation:
            'Un breve pulso de FSH acompaña al pico de LH justo cuando se libera el óvulo.',
          luteal:
            'La FSH descansa en niveles bajos mientras la progesterona evita que maduren nuevos folículos antes de tiempo.',
        },
        fertilizationCallout:
          'La FSH permanece muy baja para pausar el reclutamiento de nuevos óvulos al inicio del embarazo.',
      },
      lh: {
        name: 'LH (Hormona luteinizante)',
        shortName: 'LH',
        role: 'Provoca un pico rápido a mitad de ciclo que abre el folículo maduro y libera el óvulo.',
        phaseCallouts: {
          menstrual:
            'La LH se mantiene en reposo mientras el útero completa la renovación menstrual.',
          follicular:
            'La LH espera tranquila hasta que el estrógeno alcanza el umbral necesario para disparar el pico.',
          ovulation:
            'El pico intenso de LH debilita la pared del folículo dominante y libera el óvulo en ~24–36 horas.',
          luteal:
            'Tras ovular, la LH regresa a su línea base mientras el folículo restante forma el cuerpo lúteo.',
        },
        fertilizationCallout:
          'La LH baja con normalidad; las señales del embrión asumen el sostén del cuerpo lúteo.',
      },
    },
    bbt: {
      name: 'Temperatura basal (BBT)',
      shortName: 'Temp. basal',
      toggleLabel: 'Ver Temp (BBT)',
      baselineNote: 'Línea base más fresca antes de ovular',
      elevatedNote: 'Sube ~0.4°C por acción de la progesterona',
      fertilizationNote: 'Permanece elevada por la progesterona sostenida',
    },
    trends: {
      low: 'Baja',
      rising: 'Subiendo',
      peak: 'Pico',
      steady: 'Estable',
      falling: 'Bajando',
    },
    organs: {
      uterus: {
        name: 'Útero',
        medicalTerm: 'Miometrio (pared muscular)',
        phases: {
          menstrual:
            'Suaves contracciones en ola ayudan a expulsar con fluidez el tejido menstrual de la cavidad.',
          follicular:
            'La pared muscular descansa relajada mientras el revestimiento interno se regenera.',
          ovulation:
            'Un tono muscular suave ayuda a dirigir los fluidos hacia las trompas.',
          luteal:
            'La progesterona relaja profundamente el músculo uterino para ofrecer un entorno estable y tranquilo.',
        },
        fertilizationLuteal:
          'Cálido, relajado y muy irrigado, el útero protege al blastocisto ya implantado.',
      },
      endometrium: {
        name: 'Endometrio',
        medicalTerm: 'Revestimiento uterino interno',
        phases: {
          menstrual:
            'La capa funcional superior se desprende hasta ~2–3 mm, mientras la capa basal permanente queda intacta para reconstruirse.',
          follicular:
            'Impulsadas por el estrógeno, sus células, glándulas y vasos sanguíneos crecen con rapidez.',
          ovulation:
            'Con ~10 mm de grosor y buena irrigación, queda listo para pasar de crecer a nutrir.',
          luteal:
            'La progesterona enrolla los vasos espirales y llena las glándulas de nutrientes, volviendo el tejido muy esponjoso.',
        },
        fertilizationLuteal:
          'En lugar de desprenderse, este colchón de ~14+ mm abraza y alimenta al blastocisto implantado.',
      },
      ovary: {
        name: 'Ovarios',
        medicalTerm: 'Folículos y cuerpo lúteo',
        phases: {
          menstrual:
            'Incluso al iniciar el sangrado, varios folículos diminutos despiertan gracias a la FSH temprana.',
          follicular:
            'Un folículo dominante crece hasta ~20 mm, lleno de líquido y un óvulo en maduración mientras produce estrógeno.',
          ovulation:
            'El folículo maduro se abre suavemente en el borde del ovario y libera el óvulo hacia la trompa.',
          luteal:
            'El folículo vacío se convierte en el cuerpo lúteo dorado para producir progesterona; si no hay fecundación, se reduce gradualmente.',
        },
        fertilizationLuteal:
          'El cuerpo lúteo dorado se mantiene brillante y activo para seguir suministrando progesterona.',
      },
      fallopian: {
        name: 'Trompas de Falopio',
        medicalTerm: 'Oviductos y fimbrias',
        phases: {
          menstrual:
            'Las trompas y sus delicadas fimbrias descansan suavemente junto a cada ovario.',
          follicular:
            'El estrógeno creciente aumenta la humedad interna y prepara los finos cilios de la trompa.',
          ovulation:
            'Las fimbrias abrazan la superficie del ovario para recoger el óvulo recién liberado.',
          luteal:
            'Los cilios impulsan al óvulo rumbo al útero (si no es fecundado, se reabsorbe naturalmente en ~24 h).',
        },
        fertilizationLuteal:
          'Tras la fecundación en la trompa, el grupo celular en división viaja ~5–6 días hacia la cavidad uterina.',
      },
      cervix: {
        name: 'Cuello uterino',
        medicalTerm: 'Cérvix y moco cervical',
        phases: {
          menstrual:
            'Algo más bajo y entreabierto para dejar salir cómodamente el flujo menstrual.',
          follicular:
            'Al subir el estrógeno, se ablanda, asciende un poco y produce fluido más claro y húmedo.',
          ovulation:
            'Alto, blando y ligeramente abierto, con moco elástico tipo clara de huevo que protege y guía a los espermatozoides.',
          luteal:
            'La progesterona lo vuelve más firme y cerrado, espesando el moco como barrera protectora.',
        },
        fertilizationLuteal:
          'Permanece firme y sellado por un tapón mucoso denso que resguarda el interior uterino.',
      },
    },
    endometriumCloseup: {
      title: 'Corte del Endometrio',
      thicknessLabel: 'Grosor',
      layers: {
        functional: 'Capa funcional (se renueva)',
        basal: 'Capa basal (base permanente)',
        myometrium: 'Pared muscular',
        vessels: 'Vasos espirales',
        glands: 'Glándulas nutritivas',
        blastocyst: 'Blastocisto implantado',
      },
      captions: {
        menstrual:
          'La capa funcional se desprende suavemente mientras la capa basal permanece lista para regenerar.',
        follicular:
          'Glándulas rectas y vasos nuevos reconstruyen con rapidez la capa funcional bajo el estrógeno.',
        ovulation:
          'Un tejido aterciopelado de ~10 mm alcanza su punto óptimo para pasar a nutrir.',
        luteal:
          'Los vasos espirales se enrollan y las glándulas se llenan de nutrientes con la progesterona.',
      },
      fertilizationCaption:
        'El diminuto blastocisto se anida dentro del colchón nutritivo de ~14+ mm.',
    },
    mucus: {
      menstrual: {
        title: 'Flujo menstrual',
        texture: 'Sangre y tejido endometrial',
        fertilityCue: 'Fertilidad muy baja — renovación del útero',
      },
      dry: {
        title: 'Seco / Mínimo',
        texture: 'Poca o nula humedad perceptible',
        fertilityCue: 'Fertilidad baja — inicio de fase folicular',
      },
      creamy: {
        title: 'Cremoso / Tipo loción',
        texture: 'Suave, opaco y húmedo',
        fertilityCue: 'Acercándose a la ventana fértil por el estrógeno',
      },
      eggwhite: {
        title: 'Claro y elástico',
        texture: 'Resbaladizo, similar a clara de huevo',
        fertilityCue: 'Fertilidad máxima — fluido favorable',
      },
      thick: {
        title: 'Espeso / Pegajoso',
        texture: 'Denso y opaco como barrera',
        fertilityCue: 'Posovulación — la progesterona sella el cérvix',
      },
    },
    cues: {
      sectionTitle: 'Lo que podrías notar',
      disclaimerNote: 'Patrones frecuentes — cada cuerpo vive el ciclo distinto.',
      ovaryStatusTitle: 'Ovario y óvulo',
      follicleGrowing: 'Folículo en crecimiento (~{mm} mm)',
      ovulationNow: 'Óvulo saliendo hacia la trompa (~{mm} mm)',
      corpusLuteumActive: 'Cuerpo lúteo dorado activo',
      corpusAlbicansFading: 'Cuerpo lúteo en retroceso gradual',
      corpusLuteumSustained: 'Cuerpo lúteo sostenido y activo',
      mucusTitle: 'Flujo cervical',
      bbtTitle: 'Temp. basal',
      byPhase: {
        menstrual: [
          'Cólicos suaves o calor pélvico al renovarse el endometrio',
          'Menor energía física y necesidad natural de descanso',
          'Disminuye la sensibilidad en los senos al bajar la progesterona',
        ],
        follicular: [
          'Energía más estable, mente despejada y ánimo en ascenso con el estrógeno',
          'La piel suele sentirse más equilibrada',
          'Aumento gradual de humedad o flujo cremoso',
        ],
        ovulation: [
          'Flujo transparente y elástico (tipo clara de huevo)',
          'Posible molestia pélvica leve de un solo lado',
          'Ligero descenso seguido de subida térmica al día siguiente',
        ],
        luteal: [
          'Temperatura basal levemente más cálida (~0.4°C más alta)',
          'Sensibilidad en los senos, apetito distinto o ritmo más pausado',
          'Mayor sensibilidad emocional si baja la progesterona al final',
        ],
      },
      fertilizationLuteal: [
        'La temperatura basal sigue elevada más allá de los 14 días',
        'Sensibilidad en los senos, cansancio o plenitud pélvica leve',
        'No inicia el sangrado porque la progesterona se mantiene alta',
      ],
    },
    tour: {
      stepLabel: 'Paso',
      back: 'Atrás',
      next: 'Siguiente',
      finish: 'Explorar libre',
      close: 'Cerrar guía',
      steps: {
        menstrualReset: {
          title: 'Días 1–5: Reinicio suave',
          body: 'Al bajar la progesterona al final de un ciclo sin fecundación, el endometrio funcional se desprende mientras la capa basal queda lista para reconstruir.',
        },
        fshRecruits: {
          title: 'Folicular temprana: FSH despierta folículos',
          body: 'Observa la curva verde de FSH: estimula varios folículos con líquido dentro del ovario hasta que uno toma el liderazgo.',
        },
        estrogenBuilds: {
          title: 'Folicular tardía: El estrógeno reconstruye',
          body: 'El folículo dominante libera estrógeno (coral), engrosando el endometrio de ~2 mm a ~10 mm y volviendo el moco cervical claro y elástico.',
        },
        lhOvulation: {
          title: 'Mitad del ciclo: Pico de LH y ovulación',
          body: 'El estrógeno alto dispara el pico ámbar de LH. Entre 24 y 36 horas después, el folículo libera el óvulo hacia las fimbrias de la trompa.',
        },
        progesteroneLuteal: {
          title: 'Fase lútea: La progesterona acolcha',
          body: 'El folículo vacío se vuelve cuerpo lúteo dorado y libera progesterona (violeta) para elevar la temperatura basal y nutrir el endometrio.',
        },
        theFork: {
          title: 'La bifurcación: ¿Y si hay fecundación?',
          body: 'En modo Fecundación, la implantación (~7 días tras ovular) mantiene activo al cuerpo lúteo, la progesterona sube y el endometrio nutre en vez de desprenderse.',
        },
      },
    },
    disclaimer: {
      title: 'Sobre Atlas del Ciclo',
      paragraphs: [
        'Atlas del Ciclo es una guía visual educativa diseñada para acercar la anatomía reproductiva y la alfabetización corporal de forma clara y cálida.',
        'Las curvas hormonales, el grosor endometrial en milímetros y las señales físicas muestran patrones promedio de referencia, no mediciones diagnósticas personales.',
        'Esta herramienta es solo educativa y no sustituye el acompañamiento médico ni métodos clínicos de fertilidad.',
      ],
      variationTitle: 'Por qué varía la duración (21–35 días)',
      variationBody:
        'Al mover el selector de duración del ciclo verás un dato clave: la fase lútea (de la ovulación a la siguiente regla) suele durar ~14 días, mientras que los ciclos más cortos o largos cambian sobre todo por el ritmo de la fase folicular.',
      close: 'Entendido',
    },
    chart: {
      title: 'Hormonas y temperatura durante el ciclo',
      hint: 'Arrastra sobre la gráfica para recorrer los días • Pasa el cursor por una hormona para resaltar sus órganos',
      hormoneHighlightPrefix: 'Enfoque:',
      clickToPin: 'Clic para fijar',
      ovulationMarker: 'Ovulación',
      implantationMarker: 'Implantación',
    },
  },
};
