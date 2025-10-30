import { HfInference } from '@huggingface/inference'
import { SearchQuery, StreamResponse, Citation, ApiResponse } from '../types'

// Configuration
const MISTRAL_API_KEY = import.meta.env.VITE_MISTRAL_API_KEY || 'your-mistral-api-key'
const HF_API_KEY = import.meta.env.VITE_HF_API_KEY || 'your-huggingface-api-key'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

interface StreamCallbacks {
  onChunk: (chunk: StreamResponse) => void
  onError: (error: string) => void
  onComplete: () => void
}

export class ChatService {
  private hf: HfInference
  
  constructor() {
    this.hf = new HfInference(HF_API_KEY)
  }
  
  /**
   * Send a message and handle streaming response
   */
  async sendMessage(query: SearchQuery, callbacks: StreamCallbacks): Promise<void> {
    try {
      // In a real implementation, this would call your RAG backend
      // For now, we'll simulate the Nelson-GPT pediatric responses
      await this.simulateNelsonResponse(query, callbacks)
    } catch (error) {
      console.error('Chat service error:', error)
      callbacks.onError('Failed to get response from Nelson-GPT')
    }
  }
  
  /**
   * Simulate Nelson-GPT responses with pediatric knowledge
   */
  private async simulateNelsonResponse(query: SearchQuery, callbacks: StreamCallbacks): Promise<void> {
    const responses = this.getNelsonResponse(query.query, query.mode)
    
    // Simulate streaming by sending chunks
    let content = ''
    const words = responses.content.split(' ')
    
    for (let i = 0; i < words.length; i++) {
      content += (i > 0 ? ' ' : '') + words[i]
      
      callbacks.onChunk({
        content,
        isComplete: false
      })
      
      // Simulate typing delay
      await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100))
    }
    
    // Send final chunk with citations and follow-ups
    callbacks.onChunk({
      content,
      isComplete: true,
      citations: responses.citations,
      followUps: responses.followUps
    })
    
    callbacks.onComplete()
  }
  
  /**
   * Get Nelson-GPT response based on query and mode
   */
  private getNelsonResponse(query: string, mode: 'academic' | 'clinical') {
    const lowerQuery = query.toLowerCase()
    
    // Pediatric knowledge responses
    if (lowerQuery.includes('kawasaki')) {
      return {
        content: mode === 'clinical' 
          ? `**Kawasaki Disease - Clinical Assessment**

**Diagnostic Criteria (Must have fever + 4/5 criteria):**
1. Fever ≥5 days
2. Bilateral conjunctival injection (non-exudative)
3. Oral mucosa changes (strawberry tongue, cracked lips)
4. Extremity changes (erythema, edema, desquamation)
5. Polymorphous rash
6. Cervical lymphadenopathy (≥1.5cm)

**Immediate Actions:**
- Obtain echocardiogram within 24-48 hours
- CBC with differential, ESR, CRP, liver enzymes
- Urinalysis (sterile pyuria common)
- Blood cultures to rule out bacterial infection

**Treatment:**
- IVIG 2g/kg over 10-12 hours within 10 days of fever onset
- High-dose aspirin 80-100mg/kg/day divided q6h until fever resolves
- Cardiology consultation for coronary artery evaluation`
          : `**Kawasaki Disease - Academic Overview**

Kawasaki disease is an acute, self-limited vasculitis primarily affecting medium-sized arteries, with a predilection for coronary arteries. First described by Tomisaku Kawasaki in 1967, it is the leading cause of acquired heart disease in children in developed countries.

**Epidemiology:**
- Peak incidence: 6 months to 5 years
- Male predominance (1.5:1)
- Higher incidence in Asian populations
- Seasonal clustering (winter/spring)

**Pathophysiology:**
- Immune-mediated vasculitis triggered by unknown infectious agent
- Three phases: acute febrile, subacute, convalescent
- Coronary artery involvement in 25% of untreated cases

**Complications:**
- Coronary artery aneurysms (most serious)
- Myocardial infarction
- Peripheral arterial occlusion
- Aortic root dilatation`,
        citations: [
          {
            id: '1',
            title: 'Kawasaki Disease: Diagnosis and Management',
            snippet: 'Kawasaki disease is an acute febrile illness of unknown etiology that occurs predominantly in infants and young children.',
            source: 'Nelson Textbook of Pediatrics, Chapter 176',
            url: '#'
          },
          {
            id: '2', 
            title: 'AHA Scientific Statement on Kawasaki Disease',
            snippet: 'Guidelines for diagnosis, treatment, and long-term management of Kawasaki disease.',
            source: 'American Heart Association',
            url: '#'
          }
        ],
        followUps: [
          'Coronary artery complications in Kawasaki disease',
          'IVIG-resistant Kawasaki disease treatment',
          'Long-term cardiac follow-up protocols',
          'Differential diagnosis of prolonged fever in children'
        ]
      }
    }
    
    if (lowerQuery.includes('hypoglycemia') || lowerQuery.includes('neonatal')) {
      return {
        content: mode === 'clinical'
          ? `**Neonatal Hypoglycemia - Clinical Management**

**Definition:**
- Plasma glucose <40 mg/dL (2.2 mmol/L) in term infants
- <30 mg/dL (1.7 mmol/L) in preterm infants

**At-Risk Populations:**
- IDM (Infant of Diabetic Mother)
- SGA/IUGR infants
- Preterm infants
- Late preterm (34-36 weeks)
- Large for gestational age

**Clinical Signs:**
- Jitteriness, tremors
- Poor feeding, lethargy
- Hypothermia
- Apnea, cyanosis
- Seizures (severe cases)

**Management Protocol:**
1. Screen at-risk infants at 30 min, 1h, 3h, 6h, 12h, 24h
2. **Asymptomatic:** Feed and recheck in 1 hour
3. **Symptomatic or <25 mg/dL:** IV dextrose 200 mg/kg (2 mL/kg D10W)
4. **Maintenance:** D10W at 4-6 mg/kg/min
5. **Goal:** Maintain glucose 45-125 mg/dL`
          : `**Neonatal Hypoglycemia - Pathophysiology & Research**

**Metabolic Adaptation at Birth:**
The transition from intrauterine to extrauterine life requires dramatic metabolic adjustments. Fetal glucose homeostasis depends entirely on maternal glucose supply via placental transfer. At birth, this supply ceases abruptly, necessitating activation of gluconeogenesis, glycogenolysis, and alternative fuel utilization.

**Hormonal Regulation:**
- **Insulin:** Primary anabolic hormone, may be elevated in IDM
- **Glucagon:** Stimulates hepatic glucose production
- **Cortisol:** Promotes gluconeogenesis
- **Growth hormone:** Counter-regulatory hormone
- **Catecholamines:** Stimulate glycogenolysis

**Risk Factors & Mechanisms:**
1. **Increased glucose utilization:** IDM (hyperinsulinism)
2. **Decreased glucose production:** Preterm, SGA (limited glycogen stores)
3. **Increased glucose consumption:** Cold stress, respiratory distress

**Long-term Neurodevelopmental Concerns:**
Persistent or severe hypoglycemia can lead to neuronal injury, particularly in the occipital cortex and hippocampus.`,
        citations: [
          {
            id: '1',
            title: 'Disorders of Carbohydrate Metabolism',
            snippet: 'Neonatal hypoglycemia represents a critical adaptation challenge in the immediate postnatal period.',
            source: 'Nelson Textbook of Pediatrics, Chapter 107',
            url: '#'
          },
          {
            id: '2',
            title: 'AAP Clinical Report: Postnatal Glucose Homeostasis',
            snippet: 'Evidence-based approach to screening and management of neonatal hypoglycemia.',
            source: 'American Academy of Pediatrics',
            url: '#'
          }
        ],
        followUps: [
          'Persistent hyperinsulinemic hypoglycemia',
          'Neurodevelopmental outcomes after neonatal hypoglycemia',
          'Glucose screening protocols in well-baby nursery',
          'Maternal diabetes impact on neonatal glucose homeostasis'
        ]
      }
    }
    
    if (lowerQuery.includes('depression') || lowerQuery.includes('adolescent')) {
      return {
        content: mode === 'clinical'
          ? `**Adolescent Depression - Clinical Screening & Management**

**Screening Tools:**
- **PHQ-9A:** Modified Patient Health Questionnaire for adolescents
- **PHQ-2:** Brief 2-question screen (sensitivity 96%)
- **GAPS:** Guidelines for Adolescent Preventive Services

**Clinical Interview - Key Areas:**
1. **Mood symptoms:** Sadness, irritability, anhedonia
2. **Neurovegetative signs:** Sleep, appetite, energy, concentration
3. **Functional impairment:** School, relationships, activities
4. **Risk assessment:** Suicidal ideation, self-harm, substance use
5. **Family history:** Depression, suicide, psychiatric illness

**DSM-5 Criteria (≥5 symptoms for ≥2 weeks):**
- Depressed/irritable mood
- Anhedonia
- Weight/appetite changes
- Sleep disturbance
- Psychomotor changes
- Fatigue
- Worthlessness/guilt
- Concentration difficulties
- Suicidal ideation

**Treatment Approach:**
1. **Mild:** Psychotherapy (CBT, IPT)
2. **Moderate-Severe:** Psychotherapy + SSRI
3. **First-line SSRI:** Fluoxetine or sertraline
4. **Monitoring:** Weekly x 4 weeks, then every 2 weeks x 4 weeks`
          : `**Adolescent Depression - Epidemiology & Development**

**Epidemiological Trends:**
The prevalence of major depressive disorder increases dramatically during adolescence, from approximately 1% in pre-pubertal children to 4-8% in adolescents. This represents one of the most significant mental health challenges facing contemporary pediatric practice.

**Developmental Considerations:**
- **Neurobiological:** Prefrontal cortex maturation, limbic system development
- **Psychosocial:** Identity formation, peer relationships, academic pressures
- **Hormonal:** Puberty-related hormonal fluctuations
- **Cognitive:** Abstract thinking development, future orientation

**Risk Factors:**
1. **Biological:** Genetic predisposition, female gender (post-puberty)
2. **Psychological:** Negative cognitive style, poor coping skills
3. **Social:** Family dysfunction, peer rejection, bullying
4. **Environmental:** Trauma, chronic stress, socioeconomic factors

**Comorbidity Patterns:**
- Anxiety disorders (50-75%)
- Substance use disorders (20-30%)
- Eating disorders (10-20%)
- ADHD (10-30%)

**Long-term Outcomes:**
Untreated adolescent depression significantly increases risk for recurrent episodes, substance abuse, academic failure, and suicide - the second leading cause of death in this age group.`,
        citations: [
          {
            id: '1',
            title: 'Mood Disorders in Children and Adolescents',
            snippet: 'Depression in adolescence represents a serious mental health condition with significant functional impairment.',
            source: 'Nelson Textbook of Pediatrics, Chapter 31',
            url: '#'
          },
          {
            id: '2',
            title: 'USPSTF Depression Screening Guidelines',
            snippet: 'Recommendations for screening adolescents aged 12-18 years for major depressive disorder.',
            source: 'US Preventive Services Task Force',
            url: '#'
          }
        ],
        followUps: [
          'Suicide risk assessment in adolescents',
          'SSRI safety and black box warnings',
          'Family therapy approaches for adolescent depression',
          'School-based mental health interventions'
        ]
      }
    }
    
    // Default response for general pediatric queries
    return {
      content: mode === 'clinical'
        ? `I'd be happy to help with your pediatric clinical question. As Nelson-GPT, I can provide evidence-based guidance on:

• **Diagnostic approaches** and clinical decision-making
• **Treatment protocols** and medication dosing
• **Emergency management** and acute care
• **Preventive care** and screening guidelines
• **Growth and development** assessments

Could you please specify your clinical scenario or question? For example:
- Patient age and presenting symptoms
- Specific condition or differential diagnosis
- Treatment decisions or management questions

This will help me provide the most relevant and actionable clinical guidance from the Nelson Textbook of Pediatrics and current pediatric literature.`
        : `Welcome to Nelson-GPT! I'm here to help with pediatric medicine questions from an academic perspective. I can provide comprehensive information on:

• **Disease mechanisms** and pathophysiology
• **Clinical research** and evidence base
• **Epidemiological data** and population health
• **Developmental biology** and pediatric pharmacology
• **Differential diagnosis** frameworks
• **Public health** and prevention strategies

What specific pediatric topic would you like to explore? I can discuss:
- Childhood diseases and syndromes
- Growth and development principles
- Pediatric subspecialty areas
- Recent advances in pediatric medicine
- Clinical guidelines and recommendations

Please feel free to ask specific questions, and I'll provide detailed, evidence-based responses with relevant citations.`,
      citations: [
        {
          id: '1',
          title: 'Nelson Textbook of Pediatrics Overview',
          snippet: 'Comprehensive resource for pediatric medicine covering all aspects of child health and disease.',
          source: 'Nelson Textbook of Pediatrics, 21st Edition',
          url: '#'
        }
      ],
      followUps: [
        'Common pediatric emergencies',
        'Childhood immunization schedules',
        'Developmental milestones by age',
        'Pediatric medication dosing guidelines'
      ]
    }
  }
  
  /**
   * Perform semantic search in the knowledge base
   * In a real implementation, this would query your Neon PostgreSQL database
   */
  async searchKnowledge(query: string, mode: 'academic' | 'clinical'): Promise<Citation[]> {
    // This would be implemented with your RAG pipeline
    // For now, return mock citations
    return [
      {
        id: '1',
        title: 'Relevant Nelson Chapter',
        snippet: 'This chapter covers the topic in detail...',
        source: 'Nelson Textbook of Pediatrics',
        url: '#'
      }
    ]
  }
  
  /**
   * Generate embeddings for search queries
   * Using Hugging Face's sentence-transformers
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.hf.featureExtraction({
        model: 'sentence-transformers/all-MiniLM-L6-v2',
        inputs: text
      })
      
      return Array.isArray(response) ? response : []
    } catch (error) {
      console.error('Error generating embedding:', error)
      return []
    }
  }
}

// Export singleton instance
export default new ChatService()