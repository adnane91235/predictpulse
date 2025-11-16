import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HelpCircle, TrendingUp, Wallet, DollarSign, Shield, Clock, Users, BarChart3 } from "lucide-react";

export default function Faq() {
  return (
    <div className="min-h-screen" style={{ background: "var(--pp-bg)" }}>
      <div className="container mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-4">
            <HelpCircle className="w-8 h-8" style={{ color: "var(--pp-primary)" }} />
            <h1 
              className="text-4xl md:text-5xl font-bold"
              style={{ 
                fontFamily: "Inter Tight",
                color: "var(--pp-text)"
              }}
            >
              שאלות נפוצות
            </h1>
          </div>
          <p 
            className="text-lg md:text-xl max-w-2xl mx-auto"
            style={{ color: "var(--pp-text-secondary)" }}
          >
            כל מה שצריך לדעת על PredictPlus - פלטפורמת החיזוי והמסחר המתקדמת
          </p>
        </div>

        {/* Quick Guide Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <TrendingUp className="w-8 h-8 mb-2" style={{ color: "var(--pp-primary)" }} />
              <CardTitle>איך לבצע חיזוי?</CardTitle>
              <CardDescription>
                קנה מניות 'כן' או 'לא' בהתאם לחיזוי שלך. קניית מניות היא כמו הימור על התוצאה. הסיכויים משתנים בזמן אמת כשסוחרים אחרים מהמרים.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Wallet className="w-8 h-8 mb-2" style={{ color: "var(--pp-positive)" }} />
              <CardTitle>איך לטעון חשבון?</CardTitle>
              <CardDescription>
                טען את החשבון שלך עם קריפטו, כרטיס אשראי/חיוב, או העברה בנקאית - ואז אתה מוכן להמר. אין מגבלות על הימורים ואין עמלות.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <DollarSign className="w-8 h-8 mb-2" style={{ color: "var(--pp-warning)" }} />
              <CardTitle>איך למכור ולרווח?</CardTitle>
              <CardDescription>
                מכור את מניות ה'כן' או 'לא' שלך בכל עת, או חכה עד שהשוק מסתיים כדי לפדות מניות מנצחות תמורת $1 כל אחת. צור חשבון ובצע את העסקה הראשונה שלך תוך דקות.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Main FAQ Accordion */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">שאלות ותשובות מקיפות</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {/* Getting Started */}
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                    <span className="font-semibold">מה זה PredictPlus ואיך זה עובד?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p>
                      PredictPlus היא פלטפורמת שווקים לחיזוי (Prediction Markets) המאפשרת לך להמר על תוצאות של אירועים עתידיים בעולם האמיתי. המערכת מבוססת על טכנולוגיית Blockchain ומשתמשת באלגוריתם תמחור מתקדם (LMSR) לקביעת מחירים דינמיים.
                    </p>
                    <p>
                      כשאתה קונה מניות "כן" או "לא", אתה למעשה משקיע באמונה שלך בתוצאה מסוימת. ככל שיותר אנשים מאמינים באותה תוצאה, כך המחיר עולה. ברגע שהאירוע מסתיים והתוצאה ידועה, בעלי המניות המנצחות מקבלים $1 לכל מניה.
                    </p>
                    <Badge variant="outline">טכנולוגיה מתקדמת</Badge>
                    <Badge variant="outline">מחירים בזמן אמת</Badge>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
                    <span className="font-semibold">איך אני פותח חשבון ומתחיל?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="font-medium">תהליך הפתיחה פשוט וקל:</p>
                    <ol className="list-decimal list-inside space-y-2 mr-4">
                      <li>התחבר עם ארנק Solana (Phantom, Solflare, Coinbase Wallet או Backpack)</li>
                      <li>הארנק שלך יצור אוטומטית חשבון במערכת</li>
                      <li>טען יתרה לחשבון (קריפטו, כרטיס אשראי או העברה בנקאית)</li>
                      <li>התחל לסחור בשווקים שמעניינים אותך</li>
                    </ol>
                    <p>
                      <strong>חשוב לדעת:</strong> התהליך כולו לוקח פחות מ-5 דקות, ואתה יכול להתחיל לסחור מיד לאחר טעינת היתרה.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" style={{ color: "var(--pp-warning)" }} />
                    <span className="font-semibold">איך עובד התמחור? למה המחירים משתנים?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p>
                      המערכת משתמשת באלגוריתם <strong>LMSR (Logarithmic Market Scoring Rule)</strong> - מנגנון תמחור אוטומטי שמבטיח נזילות תמידית ומחירים הוגנים.
                    </p>
                    <p className="font-medium">כך זה עובד:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li>כשאתה קונה מניות "כן", המחיר שלהן עולה והמחיר של "לא" יורד</li>
                      <li>המחירים תמיד מסתכמים ל-100% (אם "כן" ב-70¢, "לא" יהיה ב-30¢)</li>
                      <li>ככל שיותר כסף נסחר בשוק, כך השפעת כל עסקה על המחיר קטנה יותר</li>
                      <li>המחיר משקף את הסיכוי הקולקטיבי שהשוק נותן לכל תוצאה</li>
                    </ul>
                    <p>
                      <strong>דוגמה:</strong> אם מניות "כן" עולות 65¢, המשמעות היא שהשוק מעריך 65% סיכוי שהאירוע יקרה.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                    <span className="font-semibold">איך אני עושה רווח מהעסקאות?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="font-medium">יש שתי דרכים עיקריות להרוויח:</p>
                    
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <p className="font-semibold mb-2">1. מסחר פעיל (Trading)</p>
                      <p>קנה מניות במחיר נמוך ומכור במחיר גבוה, בדיוק כמו בבורסה. אם קנית "כן" ב-40¢ והמחיר עלה ל-60¢, אתה יכול למכור ולרווח 20¢ למניה.</p>
                    </div>

                    <div className="bg-muted/50 p-4 rounded-lg">
                      <p className="font-semibold mb-2">2. החזקה עד הסוף (Hold to Resolution)</p>
                      <p>החזק את המניות עד שהשוק מסתיים. אם חזית נכון, כל מניה שלך שווה $1. אם קנית ב-60¢ וחזית נכון, הרווח שלך הוא 40¢ למניה (67% תשואה!).</p>
                    </div>

                    <p>
                      <strong>טיפ חשוב:</strong> אתה יכול לשלב את שתי האסטרטגיות - למכור חלק מהמניות כשהמחיר עולה ולהחזיק חלק עד הסוף.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                    <span className="font-semibold">מה זה Order Book ואיך אני משתמש בו?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p>
                      ה-Order Book (ספר ההזמנות) מציג את כל פעילות המסחר בשוק בזמן אמת. זה כלי חיוני להבנת הדינמיקה של השוק ולקבלת החלטות מושכלות.
                    </p>
                    
                    <p className="font-medium">מה תראה ב-Order Book:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li><strong>עסקאות אחרונות:</strong> מי קנה/מכר, כמה מניות ובאיזה מחיר</li>
                      <li><strong>זמן ריאלי:</strong> כל עסקה חדשה מופיעה מיד עם אנימציה</li>
                      <li><strong>היסטוריה מלאה:</strong> עקוב אחרי מגמות ופעילות סוחרים אחרים</li>
                      <li><strong>נתוני מחיר:</strong> ראה את התנודתיות והמחירים הממוצעים</li>
                    </ul>

                    <p>
                      <strong>שימוש מתקדם:</strong> סוחרים מנוסים משתמשים ב-Order Book כדי לזהות מגמות, לראות היכן יש עניין רב (תמיכה/התנגדות), ולתזמן את הכניסה והיציאה שלהם מעסקאות.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
                    <span className="font-semibold">האם הכסף שלי בטוח? מה עם אבטחה?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p className="font-medium">אבטחה היא בראש סדר העדיפויות שלנו:</p>
                    
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li><strong>חיבור ארנק מאובטח:</strong> כל התחברות דורשת חתימה קריפטוגרפית מהארנק שלך</li>
                      <li><strong>Row-Level Security (RLS):</strong> כל משתמש רואה ויכול לגשת רק למידע שלו</li>
                      <li><strong>בלוקצ'יין Solana:</strong> כל העסקאות מאושרות ומתועדות ברשת מבוזרת</li>
                      <li><strong>אין גישה לארנק:</strong> אנחנו אף פעם לא מחזיקים או ניגשים למפתחות הפרטיים שלך</li>
                      <li><strong>הצפנה מלאה:</strong> כל התקשורת מוצפנת ב-SSL/TLS</li>
                      <li><strong>ביקורת (Audit) רציפה:</strong> כל פעולת מנהל נרשמת ב-Audit Log</li>
                    </ul>

                    <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                      <p className="font-semibold text-green-900">🔒 אתה תמיד בשליטה</p>
                      <p className="text-green-800">הארנק שלך, המפתחות שלך, הכסף שלך. אנחנו רק מספקים את הפלטפורמה.</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-7">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" style={{ color: "var(--pp-warning)" }} />
                    <span className="font-semibold">יש עמלות? מה המינימום למסחר?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-4">
                      <p className="font-semibold text-blue-900 text-lg">✨ ללא עמלות מסחר!</p>
                      <p className="text-blue-800">אנחנו לא גובים עמלות על קנייה או מכירה של מניות. כל הרווח הוא שלך.</p>
                    </div>

                    <p className="font-medium">מבנה העלויות:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li><strong>עסקאות:</strong> 0% עמלה על כל עסקה</li>
                      <li><strong>משיכות:</strong> עמלות רשת בלבד (Gas fees בסולנה - בדרך כלל $0.00001-0.0001)</li>
                      <li><strong>הפקדות:</strong> תלוי באמצעי התשלום (כרטיס אשראי עשוי לכלול עמלה של ספק התשלום)</li>
                    </ul>

                    <p className="font-medium mt-4">מינימומים:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li>אין מינימום עסקה - תוכל לקנות גם מניה אחת</li>
                      <li>אין מגבלה מקסימלית - סחור כמה שאתה רוצה</li>
                      <li>מינימום הפקדה: $10 (תלוי באמצעי התשלום)</li>
                    </ul>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-8">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                    <span className="font-semibold">איך עובד סגירת השוק ופתרון התוצאה?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p>
                      כל שוק מוגדר עם תאריך סגירה ברור. כשתאריך זה מגיע או כשהאירוע מסתיים, השוק נסגר למסחר חדש.
                    </p>

                    <p className="font-medium">תהליך הפתרון:</p>
                    <ol className="list-decimal list-inside space-y-2 mr-4">
                      <li><strong>סגירת השוק:</strong> לא ניתן יותר לבצע עסקאות חדשות</li>
                      <li><strong>קביעת התוצאה:</strong> מנהלי המערכת קובעים את התוצאה הרשמית על בסיס מקורות מהימנים</li>
                      <li><strong>פרסום התוצאה:</strong> התוצאה מתפרסמת בשוק והמניות המנצחות מסומנות</li>
                      <li><strong>פדיון אוטומטי:</strong> כל מניה מנצחת שווה $1 ומתווספת אוטומטית ליתרה שלך</li>
                    </ol>

                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                      <p className="font-semibold text-yellow-900">⏱️ זמני עיבוד</p>
                      <p className="text-yellow-800">בדרך כלל, פתרון השוק לוקח בין 24-48 שעות לאחר סיום האירוע, כדי לוודא דיוק מקסימלי.</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-9">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" style={{ color: "var(--pp-positive)" }} />
                    <span className="font-semibold">מה זה Portfolio ואיך אני עוקב אחרי הרווחים שלי?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p>
                      דף ה-Portfolio הוא מרכז הפיקוד שלך - המקום שבו אתה רואה את כל ההשקעות, העסקאות וההיסטוריה שלך.
                    </p>

                    <p className="font-medium">מה תמצא ב-Portfolio:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li><strong>פוזיציות פתוחות:</strong> כל המניות שאתה מחזיק כרגע, עם שווי נוכחי ורווח/הפסד</li>
                      <li><strong>גרף ביצועים:</strong> עקוב אחרי השינוי בערך התיק שלך לאורך זמן</li>
                      <li><strong>היסטוריית עסקאות:</strong> רשימה מלאה של כל הקניות והמכירות שביצעת</li>
                      <li><strong>סטטיסטיקות:</strong> אחוז ההצלחה, סך הרווח/הפסד, מספר עסקאות ועוד</li>
                      <li><strong>שווקים שנסגרו:</strong> תוצאות השווקים שהסתיימו והרווחים/הפסדים הסופיים</li>
                    </ul>

                    <p>
                      <strong>חישוב רווח/הפסד:</strong> המערכת מחשבת אוטומטית את הערך הנוכחי של כל מניה שאתה מחזיק, משווה למחיר הקנייה, ומראה לך את הרווח/הפסד הלא ממומש (Unrealized P&L).
                    </p>

                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                      <p className="font-semibold text-blue-900">📊 ניתוח מתקדם</p>
                      <p className="text-blue-800">השתמש בגרפים ובסטטיסטיקות כדי לזהות את האסטרטגיות המנצחות שלך ולשפר את הביצועים.</p>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-10">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" style={{ color: "var(--pp-warning)" }} />
                    <span className="font-semibold">מה זה Leaderboard ואיך אני מתחרה עם סוחרים אחרים?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <p>
                      ה-Leaderboard (לוח המובילים) מציג את הסוחרים המצליחים ביותר בפלטפורמה בזמן אמת.
                    </p>

                    <p className="font-medium">קריטריונים לדירוג:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li><strong>סך רווח/הפסד:</strong> הרווח הכולל (ממומש ולא ממומש) של הסוחר</li>
                      <li><strong>אחוז הצלחה:</strong> כמה מהשווקים שהסוחר השתתף בהם הוא חזה נכון</li>
                      <li><strong>מספר עסקאות:</strong> רמת הפעילות והניסיון של הסוחר</li>
                      <li><strong>נפח מסחר:</strong> סכום הכסף הכולל שהסוחר סחר</li>
                    </ul>

                    <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg">
                      <p className="font-semibold text-purple-900">🏆 תחרות הוגנת</p>
                      <p className="text-purple-800">הדירוג מתעדכן בזמן אמת ומבוסס על ביצועים ממשיים. כל אחד יכול לטפס בדירוג!</p>
                    </div>

                    <p>
                      <strong>טיפ:</strong> לחץ על שם סוחר כדי לראות את הפרופיל המלא שלו, כולל היסטוריית עסקאות ואסטרטגיות מנצחות.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-11">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" style={{ color: "var(--pp-primary)" }} />
                    <span className="font-semibold">מה ההבדל בין "Trending" ל"Markets"?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                        <p className="font-semibold text-blue-900 mb-2">📈 Markets</p>
                        <p className="text-blue-800">
                          כל השווקים הזמינים למסחר, ממוינים לפי קטגוריות. זה המקום לחפש שווקים ספציפיים או לדפדף לפי נושא (פוליטיקה, ספורט, קריפטו וכו').
                        </p>
                      </div>

                      <div className="bg-orange-50 border border-orange-200 p-4 rounded-lg">
                        <p className="font-semibold text-orange-900 mb-2">🔥 Trending</p>
                        <p className="text-orange-800">
                          השווקים הכי פופולריים כרגע - אלה עם הכי הרבה מסחר, תנודתיות גבוהה, או שהם חמים בחדשות. זה המקום למצוא אקשן!
                        </p>
                      </div>
                    </div>

                    <p className="font-medium mt-4">איך שוק הופך ל-Trending:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li>נפח מסחר גבוה בשעות האחרונות</li>
                      <li>שינוי מחיר משמעותי (תנודתיות)</li>
                      <li>מספר סוחרים רב שמשתתפים בשוק</li>
                      <li>אירוע חם או חדשות רלוונטיות</li>
                    </ul>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-12">
                <AccordionTrigger className="text-right">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5" style={{ color: "var(--pp-negative)" }} />
                    <span className="font-semibold">מה הסיכונים? מה אם אני מפסיד כסף?</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-right" style={{ color: "var(--pp-text-secondary)" }}>
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
                      <p className="font-semibold text-red-900">⚠️ חשוב להבין</p>
                      <p className="text-red-800">
                        מסחר בשווקי חיזוי כרוך בסיכון. יתכן שתפסיד חלק או את כל הכסף שהשקעת. אל תשקיע כסף שאתה לא יכול להרשות לעצמך להפסיד.
                      </p>
                    </div>

                    <p className="font-medium">הסיכונים העיקריים:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li><strong>סיכון שוק:</strong> אם חזית לא נכון, המניות שלך יהיו חסרות ערך</li>
                      <li><strong>תנודתיות:</strong> המחירים יכולים לזוז בחדות בזמן קצר</li>
                      <li><strong>סיכון נזילות:</strong> לפעמים קשה למכור מניות במחיר שאתה רוצה (בשווקים קטנים)</li>
                      <li><strong>סיכון טכנולוגי:</strong> בעיות טכניות או תקלות בבלוקצ'יין (נדיר מאוד)</li>
                    </ul>

                    <p className="font-medium mt-4">איך למזער סיכונים:</p>
                    <ul className="list-disc list-inside space-y-2 mr-4">
                      <li>התחל עם סכומים קטנים עד שאתה מבין את המערכת</li>
                      <li>גוון - אל תשים את כל הכסף על שוק אחד</li>
                      <li>עשה מחקר - בדוק נתונים ומקורות לפני שאתה מהמר</li>
                      <li>הגדר לעצמך מגבלות (Budget) וצא כשאתה מפסיד</li>
                      <li>השתמש בפקודות Stop-Loss (מכירה אוטומטית במחיר מסוים)</li>
                    </ul>
                  </div>
                </AccordionContent>
              </AccordionItem>

            </Accordion>
          </CardContent>
        </Card>

        {/* Contact CTA */}
        <Card className="text-center">
          <CardContent className="pt-6">
            <h3 className="text-xl font-bold mb-2" style={{ color: "var(--pp-text)" }}>
              יש לך שאלה נוספת?
            </h3>
            <p className="mb-4" style={{ color: "var(--pp-text-secondary)" }}>
              אנחנו כאן לעזור! צור קשר עם צוות התמיכה שלנו
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Badge variant="outline" className="text-sm py-2 px-4">
                📧 support@predictplus.com
              </Badge>
              <Badge variant="outline" className="text-sm py-2 px-4">
                💬 צ'אט חי בפלטפורמה
              </Badge>
              <Badge variant="outline" className="text-sm py-2 px-4">
                📱 קהילת Discord
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
