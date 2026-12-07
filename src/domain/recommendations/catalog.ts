import { RecommendationCategory, RecommendationDefinition } from "./types"

const NUTRITION_CATALOG: RecommendationDefinition[] = [
    {
        id: "nutrition-hydration",
        category: "nutrition",
        title: "Stay hydrated",
        suggestion:
            "Drink water throughout the day based on your thirst and activity level.",
        explanationTemplate: "Staying hydrated supports overall wellness.",
        conditions: {},
        priority: 5,
    },
    {
        id: "nutrition-iron-rich",
        category: "nutrition",
        title: "Include iron-rich foods",
        suggestion:
            "Consider including iron-rich foods like leafy greens, legumes, or fortified cereals in your meals.",
        explanationTemplate:
            "During your {{phase}} phase, iron-rich foods can be supportive.",
        conditions: {
            phases: ["menstrual"],
        },
        priority: 6,
    },
    {
        id: "nutrition-magnesium-foods",
        category: "nutrition",
        title: "Magnesium-rich foods",
        suggestion:
            "Foods like nuts, seeds, and dark chocolate contain magnesium, which some people find supportive.",
        explanationTemplate:
            "You reported {{symptoms}}, and some people find magnesium-rich foods helpful.",
        conditions: { symptoms: ["cramps"] },
        priority: 6,
    },
    {
        id: "nutrition-light-meals",
        category: "nutrition",
        title: "Eat lighter meals",
        suggestion:
            "Smaller, more frequent meals may feel more comfortable when you're experiencing bloating.",
        explanationTemplate:
            "You reported {{symptoms}}, so lighter meals may feel more comfortable.",
        conditions: { symptoms: ["bloating"] },
        priority: 6,
    },
    {
        id: "nutrition-regular-meals",
        category: "nutrition",
        title: "Maintain regular meals",
        suggestion:
            "Keeping a regular eating schedule can help maintain steady energy levels.",
        explanationTemplate:
            "You reported {{energy}} energy, so regular meals may help maintain steadier levels.",
        conditions: { energyRange: { min: 1, max: 2 } },
        priority: 5,
    },
    {
        id: "nutrition-warming-foods",
        category: "nutrition",
        title: "Warming foods",
        suggestion:
            "Some people find warm foods and drinks comforting during their period.",
        explanationTemplate:
            "You're experiencing flow, and warm foods can be comforting.",
        conditions: { flow: ["light", "medium", "heavy"] },
        priority: 5,
    },
    {
        id: "nutrition-complex-carbs",
        category: "nutrition",
        title: "Complex carbohydrates",
        suggestion: "Whole grains and complex carbs provide sustained energy.",
        explanationTemplate:
            "You reported {{energy}} energy, so complex carbs may help with sustained energy.",
        conditions: { energyRange: { min: 1, max: 2 } },
        priority: 5,
    },
    {
        id: "nutrition-reduce-caffeine",
        category: "nutrition",
        title: "Consider reducing caffeine",
        suggestion:
            "Reducing caffeine may help if you're experiencing anxiety or sleep difficulties.",
        explanationTemplate:
            "You reported {{symptoms}}, and reducing caffeine may help.",
        conditions: { symptoms: ["anxiety", "poor-sleep"] },
        priority: 6,
    },
    {
        id: "nutrition-reduce-salt",
        category: "nutrition",
        title: "Reduce salt intake",
        suggestion: "Reducing salt may help with water retention and bloating.",
        explanationTemplate:
            "You reported {{symptoms}}, and reducing salt may help.",
        conditions: { symptoms: ["bloating"] },
        priority: 5,
    },
    {
        id: "nutrition-balanced-meals",
        category: "nutrition",
        title: "Balanced meals",
        suggestion:
            "Including protein, healthy fats, and vegetables supports overall wellness.",
        explanationTemplate: "Balanced meals support overall wellness.",
        conditions: {},
        priority: 4,
    },
]

const ACTIVITY_CATALOG: RecommendationDefinition[] = [
    {
        id: "activity-gentle-walk",
        category: "activity",
        title: "Take a gentle walk",
        suggestion:
            "A short, easy walk can be a good way to move without overexertion.",
        explanationTemplate:
            "You reported {{energy}} energy, so gentle movement may feel better.",
        conditions: { energyRange: { min: 1, max: 2 } },
        priority: 6,
    },
    {
        id: "activity-stretching",
        category: "activity",
        title: "Try stretching",
        suggestion:
            "Gentle stretching may help with muscle tension and discomfort.",
        explanationTemplate:
            "You reported {{symptoms}}, and stretching may help with discomfort.",
        conditions: { symptoms: ["cramps"] },
        priority: 7,
    },
    {
        id: "activity-yoga",
        category: "activity",
        title: "Gentle yoga",
        suggestion:
            "Restorative or gentle yoga can be both calming and supportive.",
        explanationTemplate:
            "During your {{phase}} phase, gentle yoga can be supportive.",
        conditions: { phases: ["menstrual", "luteal"] },
        priority: 5,
    },
    {
        id: "activity-listen-body",
        category: "activity",
        title: "Listen to your body",
        suggestion: "Let your body guide what kind of movement feels right today.",
        explanationTemplate:
            "Tuning into how your body feels helps you choose the right activity.",
        conditions: {},
        priority: 4,
    },
    {
        id: "activity-rest-day",
        category: "activity",
        title: "Consider a rest day",
        suggestion: "It's okay to take a rest day when you need it.",
        explanationTemplate:
            "You reported {{symptoms}}, so rest may be what your body needs.",
        conditions: { symptoms: ["fatigue"] },
        priority: 7,
    },
    {
        id: "activity-outdoor",
        category: "activity",
        title: "Get outside",
        suggestion: "Spending time outdoors can help with mood and mental clarity.",
        explanationTemplate:
            "You reported {{symptoms}}, and time outdoors may help.",
        conditions: { symptoms: ["mood-changes", "brain-fog"] },
        priority: 6,
    },
    {
        id: "activity-low-impact",
        category: "activity",
        title: "Try low-impact movement",
        suggestion:
            "Low-impact activities like walking or gentle stretching can be easier on your body.",
        explanationTemplate:
            "You reported {{symptoms}}, and low-impact movement may feel better.",
        conditions: { symptoms: ["cramps"] },
        priority: 5,
    },
    {
        id: "activity-dancing",
        category: "activity",
        title: "Put on music and move",
        suggestion: "Moving to music you enjoy can lift your mood.",
        explanationTemplate:
            "You reported {{energy}} energy — a great time to move to music.",
        conditions: { energyRange: { min: 3, max: 5 } },
        priority: 5,
    },
    {
        id: "activity-movement-breaks",
        category: "activity",
        title: "Take movement breaks",
        suggestion:
            "Short movement breaks throughout the day help maintain energy.",
        explanationTemplate:
            "You reported {{symptoms}}, and movement breaks can help with focus.",
        conditions: { symptoms: ["brain-fog"] },
        priority: 6,
    },
    {
        id: "activity-morning-movement",
        category: "activity",
        title: "Morning movement",
        suggestion:
            "Some gentle movement in the morning can help you feel more awake.",
        explanationTemplate:
            "Morning movement can help start the day with more energy.",
        conditions: {},
        priority: 4,
    },
    {
        id: "activity-modify-workout",
        category: "activity",
        title: "Modify your workout",
        suggestion:
            "If you have a regular workout routine, consider a lighter version today rather than skipping entirely.",
        explanationTemplate:
            "You reported {{energy}} energy — modifying intensity can help you stay consistent.",
        conditions: { energyRange: { min: 2, max: 3 } },
        priority: 6,
    },
]

const MENTAL_WELLNESS_CATALOG: RecommendationDefinition[] = [
    {
        id: "mental-breathing",
        category: "mental",
        title: "Deep breathing exercises",
        suggestion:
            "A few minutes of deep breathing can help with feelings of anxiety.",
        explanationTemplate:
            "You reported {{symptoms}}, and deep breathing may help.",
        conditions: { symptoms: ["anxiety"] },
        priority: 7,
    },
    {
        id: "mental-journaling",
        category: "mental",
        title: "Try journaling",
        suggestion: "Writing down your thoughts can help process emotions.",
        explanationTemplate:
            "You reported {{symptoms}}, and journaling can help process feelings.",
        conditions: { symptoms: ["mood-changes"] },
        priority: 6,
    },
    {
        id: "mental-breaks",
        category: "mental",
        title: "Take regular breaks",
        suggestion: "Short breaks can help when you're having trouble focusing.",
        explanationTemplate:
            "You reported {{symptoms}}, and regular breaks may help with focus.",
        conditions: { symptoms: ["brain-fog"] },
        priority: 6,
    },
    {
        id: "mental-meditation",
        category: "mental",
        title: "Short meditation",
        suggestion: "Even 5 minutes of meditation can help with stress.",
        explanationTemplate: "You reported {{symptoms}}, and meditation may help.",
        conditions: { symptoms: ["anxiety", "irritability"] },
        priority: 6,
    },
    {
        id: "mental-nature",
        category: "mental",
        title: "Spend time in nature",
        suggestion: "Nature exposure can support mental wellbeing.",
        explanationTemplate:
            "You reported {{symptoms}}, and time in nature may help.",
        conditions: { symptoms: ["mood-changes"] },
        priority: 5,
    },
    {
        id: "mental-social",
        category: "mental",
        title: "Connect with someone",
        suggestion: "Reaching out to a friend or loved one can be supportive.",
        explanationTemplate:
            "During your {{phase}} phase, connection can be especially supportive.",
        conditions: { phases: ["luteal"] },
        priority: 5,
    },
    {
        id: "mental-creative",
        category: "mental",
        title: "Creative activity",
        suggestion: "Engaging in something creative can help shift your focus.",
        explanationTemplate:
            "You reported {{symptoms}}, and creative activities can help refocus.",
        conditions: { symptoms: ["brain-fog"] },
        priority: 5,
    },
    {
        id: "mental-gratitude",
        category: "mental",
        title: "Gratitude practice",
        suggestion:
            "Noting things you're grateful for can support a positive outlook.",
        explanationTemplate: "A gratitude practice supports overall wellbeing.",
        conditions: {},
        priority: 4,
    },
]

const REST_CATALOG: RecommendationDefinition[] = [
    {
        id: "rest-early-bed",
        category: "rest",
        title: "Go to bed earlier",
        suggestion: "Extra sleep can help when you're feeling fatigued.",
        explanationTemplate: "You reported {{symptoms}}, so extra sleep may help.",
        conditions: { symptoms: ["fatigue"] },
        priority: 7,
    },
    {
        id: "rest-nap",
        category: "rest",
        title: "Short nap if possible",
        suggestion: "A brief nap (20-30 min) can help restore energy.",
        explanationTemplate:
            "You reported {{energy}} energy, and a short nap may help restore it.",
        conditions: { energyRange: { min: 1, max: 2 } },
        priority: 6,
    },
    {
        id: "rest-screen-free",
        category: "rest",
        title: "Screen-free wind down",
        suggestion: "Reducing screen time before bed may improve sleep quality.",
        explanationTemplate:
            "You reported {{symptoms}}, and reducing screens before bed may help.",
        conditions: { symptoms: ["poor-sleep"] },
        priority: 6,
    },
    {
        id: "rest-comfortable",
        category: "rest",
        title: "Prioritize comfort",
        suggestion: "Give yourself permission to prioritize comfort today.",
        explanationTemplate:
            "You're experiencing {{flow}} flow, so prioritizing comfort makes sense.",
        conditions: { flow: ["heavy"] },
        priority: 7,
    },
    {
        id: "rest-heat",
        category: "rest",
        title: "Use heat therapy",
        suggestion: "A heating pad or warm bath may help with cramps.",
        explanationTemplate:
            "You reported {{symptoms}}, and heat therapy may provide relief.",
        conditions: { symptoms: ["cramps"] },
        priority: 7,
    },
    {
        id: "rest-gentle-evening",
        category: "rest",
        title: "Gentle evening routine",
        suggestion: "A calm evening routine can support better sleep.",
        explanationTemplate:
            "You reported {{symptoms}}, and a gentle routine may help.",
        conditions: { symptoms: ["poor-sleep"] },
        priority: 5,
    },
    {
        id: "rest-reduce-stimulation",
        category: "rest",
        title: "Reduce stimulation",
        suggestion: "A quieter environment may help when you have a headache.",
        explanationTemplate:
            "You reported {{symptoms}}, and reducing stimulation may help.",
        conditions: { symptoms: ["headache"] },
        priority: 7,
    },
    {
        id: "rest-sleep-hygiene",
        category: "rest",
        title: "Sleep hygiene basics",
        suggestion: "Consistent sleep and wake times support better rest.",
        explanationTemplate:
            "You reported {{symptoms}}, and consistent sleep times may help.",
        conditions: { symptoms: ["interrupted-sleep"] },
        priority: 6,
    },
]

const PLANNING_CATALOG: RecommendationDefinition[] = [
    {
        id: "planning-energy-tasks",
        category: "planning",
        title: "Match tasks to energy",
        suggestion:
            "Consider how your energy feels today when planning your tasks.",
        explanationTemplate:
            "Matching tasks to your current energy helps you work more effectively.",
        conditions: {},
        priority: 5,
    },
    {
        id: "planning-reduce-load",
        category: "planning",
        title: "Reduce commitments",
        suggestion:
            "It's okay to scale back commitments when you're not feeling your best.",
        explanationTemplate: "You reported {{symptoms}}, so scaling back may help.",
        conditions: { symptoms: ["fatigue"] },
        priority: 6,
    },
    {
        id: "planning-luteal-prep",
        category: "planning",
        title: "Plan for lower energy",
        suggestion:
            "The luteal phase is when some people experience lower energy — plan accordingly.",
        explanationTemplate:
            "During your {{phase}} phase, planning for variable energy can help.",
        conditions: { phases: ["luteal"] },
        priority: 5,
    },
    {
        id: "planning-peak-energy",
        category: "planning",
        title: "Schedule challenging work",
        suggestion:
            "If you're feeling energetic, it's a good time for challenging tasks.",
        explanationTemplate:
            "You reported {{energy}} energy — a good time for demanding tasks.",
        conditions: { energyRange: { min: 4, max: 5 } },
        priority: 6,
    },
    {
        id: "planning-buffer-time",
        category: "planning",
        title: "Add buffer time",
        suggestion: "Extra buffer time reduces stress when focus is difficult.",
        explanationTemplate:
            "You reported {{symptoms}}, so extra buffer time may reduce stress.",
        conditions: { symptoms: ["brain-fog"] },
        priority: 6,
    },
]

export const RECOMMENDATION_CATALOG: RecommendationDefinition[] = [
    ...NUTRITION_CATALOG,
    ...ACTIVITY_CATALOG,
    ...MENTAL_WELLNESS_CATALOG,
    ...REST_CATALOG,
    ...PLANNING_CATALOG,
]

export const getRecommendationById = (
    id: string,
): RecommendationDefinition | undefined => {
    return RECOMMENDATION_CATALOG.find((r) => r.id === id)
}

export const getRecommendationsByCategory = (
    category: RecommendationCategory,
): RecommendationDefinition[] => {
    return RECOMMENDATION_CATALOG.filter((r) => r.category === category)
}
