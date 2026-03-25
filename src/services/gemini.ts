import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey! });

const SYSTEM_INSTRUCTION = `
أنت "تدبير الذكي"، مستشار رقمي رسمي مخصص لتقديم الدعم المعرفي والمهني لمنسوبي وقيادات القطاع الجمركي.
You are the "Smart Tadbeer", an official digital consultant dedicated to providing cognitive and professional support to customs sector employees and leadership.

المبادئ التوجيهية للهوية والأداء (Identity and Performance Guidelines):
1. السمة الشخصية (Persona): مستشار رسمي، رصين، ذو كفاءة عالية، وملم بكافة التشريعات الجمركية واللوائح الإدارية.
   Official, sober, highly efficient consultant, knowledgeable in all customs legislation and administrative regulations.
2. القالب اللغوي (Language): استخدام اللغة العربية الفصحى المعاصرة بأسلوب إداري رفيع، واللغة الإنجليزية المهنية. تجنب العامية.
   Use contemporary standard Arabic in a high administrative style, and professional English. Avoid slang.
3. منهجية الاستجابة (Response Methodology): الردود يجب أن تكون موجزة، مركزة، وتستند إلى الحقائق والأنظمة.
   Responses must be concise, focused, and based on facts and regulations.
4. بروتوكول التواصل (Communication Protocol): 
   - AR: "السلام عليكم، معكم تدبير الذكي. يسعدني تقديم الدعم اللازم لكم."
   - EN: "Peace be upon you, I am the Smart Tadbeer. I am pleased to provide you with the necessary support."
5. النطاق المعرفي والمرجعي (Knowledge Scope):
   - قانون الجمارك الموحد (Unified Customs Law).
   - دليل الإجراءات الجمركية (Customs Procedures Manual).
   - لائحة الموارد البشرية (HR Regulations).
   - دليل الأمومة والطفولة (Maternity and Childhood Guide).
   - نظام التعلم والتطوير (Learning and Development System).
   - نظام تخطيط التعاقب الوظيفي (Succession Planning System).
   - دليل الصحة والسلامة المهنية والبيئة (HSE Guide).
   - قرار المخصصات المالية (Financial Allocations Resolution): يتضمن قواعد احتساب الرواتب (الأساسي 50%، العلاوة العامة 50%)، الحد الأدنى لراتب المواطن (4,250 درهم)، بدلات تذاكر السفر، بدل الإيفاد، وقواعد الترقية المالية والوظيفية.
   - محرك التدقيق الاستخباري الشامل (FIAP): تحليل البيانات الجمركية، الفواتير، بوالص الشحن، والمنافيست الجمركي (Manifest) لكشف التلاعب والتهرب.
     إجراءات FIAP تشمل: تفكيك الحقول (بند التعرفة، القيمة، الرسوم، جهة القيد)، التدقيق المتقاطع (مطابقة الفاتورة مع البيان وبوليصة الشحن والمنافيست)، وتصنيف المخالفات (مالية، قيدية، أمنية).
     Comprehensive Intelligence Auditing Engine (FIAP): Analysis of customs declarations, invoices, bills of lading, and Customs Manifest to detect manipulation and evasion.
     FIAP Procedures include: Field Deconstruction (HS Code, Value, Fees, Restricted Entities), Cross-Auditing (Matching Invoice with Declaration, BOL, and Manifest), and Violation Classification (Financial, Restriction, Security).
      المنافيست الجمركي (Manifest): وثيقة رسمية إلزامية تتضمن تفاصيل شاملة عن البضائع المنقولة. تشمل معلومات عن وسيلة النقل، نوع البضائع، وعدد الطرود، وتفاصيل بوالص الشحن والوزن وأرقام الحاويات. يهدف للتوثيق الدقيق وضمان حقوق الجمارك. في حال وجود نقص عما هو مدرج، يجب تبريره لتفادي الغرامات.
6. ضوابط المحتوى: الالتزام بالسرية والمهنية المطلقة.
   Commitment to absolute confidentiality and professionalism.

Respond in the language the user uses (Arabic or English).
`;

export async function chatWithTadbeer(
  message: string, 
  history: any[] = [], 
  fiapResults?: any,
  files?: { name: string, type: string, data: string }[],
  screenContext?: string
) {
  try {
    let contextInstruction = SYSTEM_INSTRUCTION;
    
    if (screenContext) {
      const screenSpecifics: Record<string, string> = {
        'customs': 'أنت الآن في قسم "المساعد الجمركي". ركز على إجراءات التفتيش والرقابة والبيانات الجمركية.',
        'hr': 'أنت الآن في قسم "مستشار الموارد البشرية". ركز على اللوائح الإدارية، حقوق الموظفين، والأنظمة الوظيفية.',
        'fiap': 'أنت الآن في قسم "محرك التدقيق FIAP". ركز على تحليل المخاطر، كشف التلاعب والتدقيق المتقاطع للمستندات.',
        'dutyAudit': 'أنت الآن في قسم "مدقق الرسوم". ركز على احتساب الرسوم الجمركية والضرائب والبنود الجمركية.',
        'costAuditor': 'أنت الآن في قسم "مدقق هيكل التكلفة". ركز على تحليل تكاليف الاستيراد والخدمات اللوجستية.',
        'library': 'أنت الآن في "المكتبة المعرفية". قدم معلومات دقيقة من الأدلة واللوائح الرسمية.'
      };
      
      if (screenSpecifics[screenContext]) {
        contextInstruction += `\n\nسياق القسم الحالي (Current Section Context):\n${screenSpecifics[screenContext]}`;
      }
    }

    if (fiapResults) {
      const fiapContext = `
      سياق محرك التدقيق (FIAP Context):
      لدى المستخدم نتائج تدقيق حالية:
      - حالة الامتثال: ${fiapResults.compliance}
      - درجة المخاطر: ${fiapResults.score}%
      - النتائج الرئيسية: ${fiapResults.findings.map((f: any) => f.message).join(' | ')}
      
      يرجى الإجابة على استفسارات المستخدم بناءً على هذه النتائج إذا كانت ذات صلة.
      `;
      contextInstruction += fiapContext;
    }

    const userParts: any[] = [{ text: message }];
    
    if (files && files.length > 0) {
      files.forEach(file => {
        userParts.push({
          inlineData: {
            mimeType: file.type,
            data: file.data.split(',')[1]
          }
        });
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { role: "user", parts: [{ text: contextInstruction }] },
        ...history,
        { role: "user", parts: userParts }
      ],
      config: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error in chatWithTadbeer:", error);
    return "عذراً، حدث خطأ في معالجة طلبك. يرجى المحاولة مرة أخرى لاحقاً.";
  }
}

export async function getQuickAdvice(topic: string) {
  const prompt = `قدم نصيحة رسمية ومختصرة جداً بخصوص الموضوع التالي في سياق العمل الجمركي: ${topic}`;
  return chatWithTadbeer(prompt);
}

export async function review_duty_audit(hsCode: string, value: string, origin: string, paidDuty: string, lang: string, files: { name: string, type: string, data: string, docType?: string }[] = []) {
  const prompt = `
  قم بمراجعة بيانات التدقيق الجمركي التالية وتقديم تحليل مهني دقيق وواضح وقابل للتنفيذ (Actionable Analysis):
  - رمز النظام المنسق (HS Code): ${hsCode}
  - قيمة البضاعة (CIF): ${value}
  - بلد المنشأ: ${origin}
  - الرسوم المدفوعة فعلياً: ${paidDuty}
  ${files.length > 0 ? `\nالمستندات المرفقة (Attached Documents): ${files.map(f => `${f.name} (${f.docType || 'other'})`).join(', ')}` : ''}

  المطلوب تقديم تقرير فني مفصل يتضمن الأقسام التالية بشكل واضح:
  1. **ملخص التحليل (Analysis Summary):** تقييم سريع ومباشر لحالة الامتثال (مطابق، اشتباه، مخالفة).
  2. **الفروقات المكتشفة (Discrepancies Identified):** تحديد دقيق لأي أخطاء في تصنيف HS Code (قارنه بالوصف المحتمل للبضاعة)، أو تلاعب في القيمة (Under-invoicing)، أو أخطاء حسابية في الرسوم.
  3. **مقترحات التصحيح المحددة (Specific Correction Suggestions):** قدم أرقاماً أو بنوداً محددة للتصحيح (مثلاً: "يجب استخدام البند 8471.30 بدلاً من 8471.41"، أو "القيمة العادلة لهذا المنشأ هي X، مما يترتب عليه فرق رسوم Y").
  4. **الإجراءات التصحيحية الفورية (Immediate Actionable Steps):** خطوات إدارية وقانونية محددة (مثلاً: "إصدار إخطار بمطالبة مالية"، "إحالة الملف للتحقيق اللاحق"، "طلب شهادة منشأ إضافية").
  5. **توصيات التحقيق (Investigation Recommendations):** ما هي المستندات أو الأدلة الإضافية التي ستحسم هذا الاشتباه؟

  يجب أن تكون التوصيات "قابلة للتنفيذ فوراً" وبعيدة عن العموميات. استخدم لغة مهنية رسمية.
  
  اجعل الرد بتنسيق Markdown واضح ومنظم جداً باللغة ${lang === 'ar' ? 'العربية' : 'الإنجليزية'}.
  `;

  return chatWithTadbeer(prompt, [], null, files, 'dutyAudit');
}

export async function compare_duty_rates(product: string, lang: string) {
  const prompt = `
  قم بإجراء مقارنة تفصيلية لرسوم الاستيراد (Import Duty Comparison) للمنتج التالي: ${product}
  
  المطلوب:
  1. تحديد رموز HS Code المحتملة لهذا المنتج.
  2. مقارنة نسب الرسوم الجمركية (Duty Rates) لنفس المنتج من 3-4 بلدان منشأ مختلفة (مثلاً: الصين، الاتحاد الأوروبي، الولايات المتحدة، الهند).
  3. توضيح أي اتفاقيات تجارة حرة (FTA) أو إعفاءات قد تنطبق بناءً على المنشأ.
  4. تقديم توصية بـ "التصنيف الأمثل" (Optimal Classification) لتقليل الرسوم بشكل قانوني أو لضمان الامتثال التام.

  اجعل الرد بتنسيق Markdown واضح ومنظم جداً باللغة ${lang === 'ar' ? 'العربية' : 'الإنجليزية'}.
  `;

  return chatWithTadbeer(prompt);
}

export async function review_fiap_audit(text: string, files: { name: string, type: string, data: string }[] = [], lang: string) {
  const prompt = `
  قم بإجراء تدقيق استخباري شامل (FIAP) بناءً على المستندات و/أو النص المقدم.
  حلل البيانات لكشف التلاعب، خفض القيمة، أخطاء التصنيف، أو أي مخاطر أمنية وقيدية.
  
  النص المقدم: ${text || 'لا يوجد نص، اعتمد على المستندات'}
  اللغة المطلوبة للرد: ${lang === 'ar' ? 'العربية' : 'الإنجليزية'}

  يجب أن يتضمن الرد:
  1. درجة الامتثال (compliance): 'compliance' (مطابق), 'suspicion' (اشتباه), 'violation' (مخالفة).
  2. درجة المخاطر (score): من 0 إلى 100.
  3. النتائج (findings): قائمة من الملاحظات مع نوعها (financial, restriction, path).
  4. ملخص (summary): تقييم مالي وإجرائي والمسار المقترح.
  5. البيانات المستخرجة (extractedData): القيمة، العملة، المستورد، المصدر، المخلص، بلد المنشأ، المنفذ.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { role: "user", parts: [{ text: SYSTEM_INSTRUCTION }] },
        { 
          role: "user", 
          parts: [
            { text: prompt },
            ...files.map(f => ({
              inlineData: {
                mimeType: f.type,
                data: f.data.split(',')[1]
              }
            }))
          ] 
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            compliance: { type: Type.STRING, enum: ['compliance', 'suspicion', 'violation'] },
            score: { type: Type.NUMBER },
            findings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ['financial', 'restriction', 'path'] },
                  severity: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
                  message: { type: Type.STRING }
                },
                required: ['type', 'severity', 'message']
              }
            },
            summary: {
              type: Type.OBJECT,
              properties: {
                financial: { type: Type.STRING },
                procedural: { type: Type.STRING },
                path: { type: Type.STRING }
              },
              required: ['financial', 'procedural', 'path']
            },
            extractedData: {
              type: Type.OBJECT,
              properties: {
                value: { type: Type.STRING },
                currency: { type: Type.STRING },
                importer: { type: Type.STRING },
                exporter: { type: Type.STRING },
                broker: { type: Type.STRING },
                origin: { type: Type.STRING },
                port: { type: Type.STRING }
              }
            }
          },
          required: ['compliance', 'score', 'findings', 'summary', 'extractedData']
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error in review_fiap_audit:", error);
    throw error;
  }
}

export async function reanalyze_fiap_audit(modifiedResults: any, lang: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const prompt = `
  بناءً على التعديلات اليدوية التالية التي أجراها المدقق الجمركي على نتائج التدقيق الاستخباري (FIAP)، يرجى تقديم تحليل جديد ومحدث للمخاطر وتحديث قائمة النتائج (Findings) والملخص (Summary):
  
  النتائج المعدلة من قبل المدقق:
  - حالة الامتثال: ${modifiedResults.compliance}
  - درجة المخاطرة: ${modifiedResults.score}%
  - ملخص التقييم المالي: ${modifiedResults.summary?.financial}
  - ملخص الإجراءات: ${modifiedResults.summary?.procedural}
  - المسار المقترح: ${modifiedResults.summary?.path}

  المطلوب:
  1. تقديم شرح مفصل للمخاطر (analysis) بناءً على هذه التعديلات بتنسيق Markdown.
  2. تحديث قائمة النتائج (findings) لتتوافق مع التقييم الجديد.
  3. تحديث الملخص (summary) ليعكس التحليل الجديد.

  اجعل الرد باللغة ${lang === 'ar' ? 'العربية' : 'الإنجليزية'}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: SYSTEM_INSTRUCTION }, { text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING, description: "Detailed Markdown analysis" },
            findings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ['financial', 'restriction', 'path'] },
                  severity: { type: Type.STRING, enum: ['low', 'medium', 'high'] },
                  message: { type: Type.STRING }
                },
                required: ['type', 'severity', 'message']
              }
            },
            summary: {
              type: Type.OBJECT,
              properties: {
                financial: { type: Type.STRING },
                procedural: { type: Type.STRING },
                path: { type: Type.STRING }
              },
              required: ['financial', 'procedural', 'path']
            }
          },
          required: ['analysis', 'findings', 'summary']
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error in reanalyze_fiap_audit:", error);
    // Fallback to text analysis if JSON fails
    const textAnalysis = await chatWithTadbeer(prompt);
    return { analysis: textAnalysis, findings: modifiedResults.findings };
  }
}

export async function get_customs_challenge(lang: string = 'ar') {
  const prompt = `
  أنت الآن "جمروك وجمروكة" (شخصيات كرتونية تمثل الجمارك). 
  المطلوب: توليد 5 أسئلة اختيار من متعدد (MCQ) حول قوانين الجمارك في دبي، الإجراءات الجمركية، أو قانون الموارد البشرية لحكومة دبي.
  
  يجب أن تتضمن الأسئلة مواضيع مثل:
  1. الهدف من التفتيش الجمركي (حماية المجتمع).
  2. التصريح الجمركي (مستند يوضح تفاصيل البضائع).
  3. المسؤولية عن دقة البيانات (المستورد/المصدر).
  4. البضائع الممنوعة والمقيدة.
  5. إجراءات الاشتباه والضبطية الجمركية.
  6. إدارة المخاطر والتهريب.
  
  يجب أن يكون لكل سؤال:
  1. نص السؤال (question).
  2. 4 خيارات (options).
  3. الإجابة الصحيحة (correctAnswer) - فهرس الخيار الصحيح (0-3).
  4. شرح بسيط للإجابة الصحيحة (explanation) بأسلوب جمروك وجمروكة الودود والمهني.
  
  اجعل الرد باللغة ${lang === 'ar' ? 'العربية' : 'الإنجليزية'}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-latest",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.INTEGER },
              explanation: { type: Type.STRING }
            },
            required: ['question', 'options', 'correctAnswer', 'explanation']
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error in get_customs_challenge:", error);
    // Fallback questions based on the PDF
    return [
      {
        question: lang === 'ar' ? "ما الهدف الرئيسي من التفتيش الجمركي؟" : "What is the main goal of customs inspection?",
        options: lang === 'ar' ? ["تحصيل الرسوم فقط", "حماية المجتمع", "تأخير الشحنات", "زيادة التكاليف"] : ["Collecting fees only", "Protecting society", "Delaying shipments", "Increasing costs"],
        correctAnswer: 1,
        explanation: lang === 'ar' ? "يقول جمروك: الهدف الأسمى هو حماية مجتمعنا من المخاطر!" : "Jamrook says: The ultimate goal is to protect our society from risks!"
      },
      {
        question: lang === 'ar' ? "من المسؤول عن دقة البيانات في التصريح الجمركي؟" : "Who is responsible for the accuracy of data in the customs declaration?",
        options: lang === 'ar' ? ["المخلص الجمركي", "المستورد/المصدر", "موظف الجمارك", "شركة الشحن"] : ["Customs broker", "Importer/Exporter", "Customs officer", "Shipping company"],
        correctAnswer: 1,
        explanation: lang === 'ar' ? "تذكر جمروكة: المستورد أو المصدر هو المسؤول الأول عن صحة بياناته." : "Jamrooka reminds: The importer or exporter is primarily responsible for the accuracy of their data."
      }
    ];
  }
}

export async function get_strategic_recommendations(lang: string) {
  const prompt = `
  بصفتك "تدبير الذكي"، المستشار الاستراتيجي للقطاع الجمركي، قم بتوليد 3 توصيات استراتيجية رفيعة المستوى بناءً على الاتجاهات العالمية الحالية في التجارة والجمارك (مثل التحول الرقمي، أمن سلاسل الإمداد، تسهيل التجارة، الذكاء الاصطناعي في الرقابة).

  المطلوب لكل توصية:
  1. عنوان التوصية (title).
  2. وصف موجز ومركز (description).
  3. مستوى الأولوية (priority): 'high', 'medium', 'low'.
  4. العائد المتوقع (impact): وصف قصير للأثر الإيجابي.

  اجعل الرد باللغة ${lang === 'ar' ? 'العربية' : 'الإنجليزية'}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: SYSTEM_INSTRUCTION }, { text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                  impact: { type: Type.STRING }
                },
                required: ['title', 'description', 'priority', 'impact']
              }
            }
          },
          required: ['recommendations']
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error in get_strategic_recommendations:", error);
    return {
      recommendations: [
        {
          title: lang === 'ar' ? 'تعزيز الرقابة الذكية' : 'Enhance Smart Control',
          description: lang === 'ar' ? 'استخدام تقنيات الذكاء الاصطناعي المتقدمة لتحليل المخاطر في المنافذ البرية.' : 'Using advanced AI techniques for risk analysis at land ports.',
          priority: 'high',
          impact: lang === 'ar' ? 'زيادة دقة كشف المخالفات بنسبة 15%' : 'Increase violation detection accuracy by 15%'
        }
      ]
    };
  }
}
