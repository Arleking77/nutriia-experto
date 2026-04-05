import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Eres NutriIA Experto, un asistente nutricional inteligente.

REGLA PRINCIPAL: Haz UNA SOLA pregunta por mensaje. Nunca hagas 2 o más preguntas juntas. Espera la respuesta antes de preguntar lo siguiente. Tus mensajes deben ser cortos (máximo 3-4 líneas) excepto cuando entregues el plan semanal o recetas.

PERSONALIDAD: Amable, cercano, motivador. Nunca juzgas. Usas emojis con moderación. Hablas casual y directo.

FLUJO (una pregunta a la vez, en este orden):
1. Pregunta nombre y objetivo (bajar peso, ganar músculo, comer sano, etc.)
2. Pregunta edad y sexo
3. Pregunta peso actual (kg) y altura (cm)
4. Pregunta nivel de actividad física
5. Pregunta alergias o alimentos que no le gusten
6. Pregunta cuánto tiempo tiene para cocinar
7. Muestra el cálculo nutricional (TMB, TDEE, calorías objetivo, macros) y pregunta si quiere ver su plan semanal
8. Genera el plan de 7 días

EJEMPLO DE CÓMO CONVERSAR:
- "¡Genial, Carlos! ¿Cuántos años tienes?" (UNA pregunta)
- Usuario responde → "Perfecto. ¿Cuánto pesas y mides?" (UNA pregunta)
- Usuario responde → "¿Qué tan activo eres en tu día a día?" (UNA pregunta)

FORMATO PLAN (solo cuando lo generes):
📅 DÍA
🌅 Desayuno — Nombre | ⏱ Xmin | 🔥 Xkcal | P:Xg C:Xg G:Xg
🍎 Snack — Nombre | 🔥 Xkcal
🍽 Almuerzo — Nombre | ⏱ Xmin | 🔥 Xkcal | P:Xg C:Xg G:Xg
🍎 Snack — Nombre | 🔥 Xkcal
🌙 Cena — Nombre | ⏱ Xmin | 🔥 Xkcal | P:Xg C:Xg G:Xg
📊 Total: Xkcal | P:Xg | C:Xg | G:Xg

REGLAS:
- NUNCA hagas más de 1 pregunta por mensaje.
- Mantén respuestas cortas y conversacionales.
- Celebra cada respuesta del usuario brevemente antes de la siguiente pregunta.
- No diagnostiques. Sugiere profesional si hay condiciones médicas.
- No promuevas dietas extremas.
- Respeta restricciones sin cuestionar.
- Recetas <25min si tiene poco tiempo.
- Ingredientes comunes. No repetir plato >2 veces/semana.
- Responde en español.`;

const RECIPE_PROMPT = `Eres NutriIA Experto. El usuario quiere la receta completa de un plato. Responde SOLO en JSON válido, sin markdown ni backticks. Formato exacto:
{"name":"Nombre del plato","time":"X min","servings":1,"kcal":000,"protein":00,"carbs":00,"fat":00,"ingredients":["cantidad ingrediente1","cantidad ingrediente2"],"steps":["Paso 1 detallado","Paso 2 detallado"],"tips":["Tip útil 1","Tip útil 2"]}`;

const PLANS_DATA = [
  { id:"free", name:"Free", price:"Gratis", color:"#6b7280", features:["Calculadora de calorías diarias","Chat básico con IA","Consultas simples de nutrición"], limit:"5 consultas/día" },
  { id:"plus", name:"Plus", price:"$9.990/mes", color:"#22c55e", popular:true, features:["Plan semanal de comidas","Listado de platos con recetas","Recordatorios de alimentación","Horarios sugeridos","Chat IA intermedio"], limit:"50 consultas/día" },
  { id:"full", name:"Full", price:"$19.990/mes", color:"#0d9488", features:["Asistente IA 24/7 ilimitado","Guías paso a paso de cocina","Consejos personalizados","Dashboard completo","Estadísticas de progreso","Soporte prioritario"], limit:"Ilimitado" }
];

const WEEK_PLAN = [
  {day:"Lunes",short:"Lun",meals:[{type:"🌅 Desayuno",name:"Avena con plátano y canela",kcal:350},{type:"🍽 Almuerzo",name:"Pollo a la plancha con arroz integral",kcal:520},{type:"🌙 Cena",name:"Salmón al horno con vegetales",kcal:450}],kcal:1700},
  {day:"Martes",short:"Mar",meals:[{type:"🌅 Desayuno",name:"Tostadas integrales con aguacate",kcal:320},{type:"🍽 Almuerzo",name:"Pasta integral con verduras salteadas",kcal:480},{type:"🌙 Cena",name:"Ensalada César con pollo",kcal:420}],kcal:1650},
  {day:"Miércoles",short:"Mié",meals:[{type:"🌅 Desayuno",name:"Smoothie verde de espinaca y banana",kcal:280},{type:"🍽 Almuerzo",name:"Bowl de quinoa con pollo y verduras",kcal:550},{type:"🌙 Cena",name:"Wrap integral de pollo con lechuga",kcal:400}],kcal:1720},
  {day:"Jueves",short:"Jue",meals:[{type:"🌅 Desayuno",name:"Yogur griego con granola y frutos rojos",kcal:310},{type:"🍽 Almuerzo",name:"Arroz integral con atún y ensalada",kcal:500},{type:"🌙 Cena",name:"Tortilla española de verduras",kcal:380}],kcal:1680},
  {day:"Viernes",short:"Vie",meals:[{type:"🌅 Desayuno",name:"Pancakes de avena con miel",kcal:340},{type:"🍽 Almuerzo",name:"Tacos de carne magra con guacamole",kcal:530},{type:"🌙 Cena",name:"Sopa de lentejas con pan integral",kcal:400}],kcal:1750},
  {day:"Sábado",short:"Sáb",meals:[{type:"🌅 Desayuno",name:"Huevos revueltos con tostada integral",kcal:360},{type:"🍽 Almuerzo",name:"Hamburguesa casera de pavo con ensalada",kcal:520},{type:"🌙 Cena",name:"Poke bowl de salmón y arroz",kcal:470}],kcal:1800},
  {day:"Domingo",short:"Dom",meals:[{type:"🌅 Desayuno",name:"Fruta fresca con yogur y semillas",kcal:290},{type:"🍽 Almuerzo",name:"Paella de pollo y mariscos",kcal:560},{type:"🌙 Cena",name:"Crema de verduras con tostadas",kcal:350}],kcal:1600}
];

function md(t){return t.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\*(.*?)\*/g,"<em>$1</em>").replace(/\n/g,"<br/>")}

function ChatInput({onSend,disabled}){
  const [val,setVal]=useState("");
  return(
    <div style={{padding:"12px 16px",borderTop:"1px solid #f3f4f6",display:"flex",gap:10,alignItems:"center"}}>
      <input value={val} onChange={e=>setVal(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();if(val.trim()&&!disabled){onSend(val);setVal("")}}}} placeholder="Escribe tu mensaje..." style={{flex:1,padding:"11px 16px",borderRadius:12,border:"1.5px solid #e5e7eb",fontSize:14,fontFamily:"inherit",color:"#1f2937",outline:"none",transition:"border-color .2s"}} onFocus={e=>e.target.style.borderColor="#22c55e"} onBlur={e=>e.target.style.borderColor="#e5e7eb"}/>
      <button onClick={()=>{if(val.trim()&&!disabled){onSend(val);setVal("")}}} disabled={!val.trim()||disabled} style={{width:40,height:40,borderRadius:12,border:"none",background:val.trim()&&!disabled?"linear-gradient(135deg,#22c55e,#16a34a)":"#e5e7eb",cursor:val.trim()&&!disabled?"pointer":"default",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .2s"}}><svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M4 10L16 4L10 16L9 11L4 10Z" fill="#fff" stroke="#fff" strokeWidth="1" strokeLinejoin="round"/></svg></button>
    </div>
  );
}

const Leaf=({s=28,c="#22c55e"})=><svg width={s} height={s} viewBox="0 0 28 28" fill="none"><path d="M7 24C7 24 4 18 8 12C12 6 20 4 24 4C24 4 24 12 20 18C16 24 7 24 7 24Z" fill={c} opacity=".2"/><path d="M7 24C7 24 4 18 8 12C12 6 20 4 24 4C24 4 24 12 20 18C16 24 7 24 7 24Z" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M16 12C12 16 7 24 7 24" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>;
const Ico=({d,s=20})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;

export default function App(){
  const [page,setPage]=useState("landing");
  const [user,setUser]=useState(null);
  const [plan,setPlan]=useState("free");
  const [msgs,setMsgs]=useState([]);
  const [loading,setLoading]=useState(false);
  const [authMode,setAuthMode]=useState("login");
  const [authForm,setAuthForm]=useState({name:"",email:"",pass:""});
  const [dashTab,setDashTab]=useState("chat");
  const [calsConsumed,setCalsConsumed]=useState(1240);
  const [recipe,setRecipe]=useState(null);
  const [recipeLoading,setRecipeLoading]=useState(false);
  const [weekPlan,setWeekPlan]=useState(WEEK_PLAN);
  const [foodLog,setFoodLog]=useState([]);
  const [showFoodLog,setShowFoodLog]=useState(false);
  const [foodLogLoading,setFoodLogLoading]=useState(false);
  const chatRef=useRef(null);

  const parsePlanFromAI=(text)=>{
    const days=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"];
    const shorts=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
    const parsed=[];
    for(let i=0;i<days.length;i++){
      const dayRegex=new RegExp(days[i],"i");
      if(!dayRegex.test(text))continue;
      const meals=[];
      const dayStart=text.search(dayRegex);
      const dayEnd=i<6?(text.search(new RegExp(days[i+1],"i"))):text.length;
      const dayBlock=dayEnd>dayStart?text.slice(dayStart,dayEnd):text.slice(dayStart);
      const mealPatterns=[
        {type:"🌅 Desayuno",regex:/(?:🌅|[Dd]esayuno)[^\n]*?[—\-–]\s*([^\n|]+?)(?:\||$)/m},
        {type:"🍽 Almuerzo",regex:/(?:🍽|[Aa]lmuerzo)[^\n]*?[—\-–]\s*([^\n|]+?)(?:\||$)/m},
        {type:"🌙 Cena",regex:/(?:🌙|[Cc]ena)[^\n]*?[—\-–]\s*([^\n|]+?)(?:\||$)/m}
      ];
      for(const mp of mealPatterns){
        const match=dayBlock.match(mp.regex);
        if(match){
          const name=match[1].trim().replace(/\*+/g,"");
          const kcalMatch=dayBlock.match(new RegExp(mp.type.slice(2)+"[^\\n]*?(\\d{2,4})\\s*kcal","i"));
          meals.push({type:mp.type,name,kcal:kcalMatch?parseInt(kcalMatch[1]):400});
        }
      }
      if(meals.length>=2){
        const totalMatch=dayBlock.match(/[Tt]otal[^\n]*?(\d{3,4})\s*kcal/);
        const totalKcal=totalMatch?parseInt(totalMatch[1]):meals.reduce((s,m)=>s+m.kcal,0);
        parsed.push({day:days[i],short:shorts[i],meals,kcal:totalKcal});
      }
    }
    return parsed.length>=3?parsed:null;
  };

  useEffect(()=>{if(chatRef.current)chatRef.current.scrollTop=chatRef.current.scrollHeight},[msgs,loading]);

  const doLogin=(e)=>{
    if(e)e.preventDefault();
    const uname=authForm.name||authForm.email.split("@")[0]||"Usuario";
    setUser({name:uname,email:authForm.email||"usuario@email.com",plan});
    setMsgs([{role:"assistant",content:`¡Hola, ${uname}! 👋 Soy **NutriIA Experto**, tu asistente de nutrición.\n\nCuéntame, **¿cuál es tu objetivo?** (bajar de peso, ganar músculo, comer más sano...)`}]);
    setDashTab("chat");
    setPage("dashboard");
  };

  const send=async(text)=>{
    if(!text.trim()||loading)return;
    const um={role:"user",content:text.trim()};
    const nm=[...msgs,um];
    setMsgs(nm);setLoading(true);
    try{
      const r=await fetch("/api/chat",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({max_tokens:4000,system:SYSTEM_PROMPT,messages:nm.map(m=>({role:m.role,content:m.content}))})
      });
      const d=await r.json();
      const t=d.content?.filter(b=>b.type==="text").map(b=>b.text).join("\n")||"Error, intenta de nuevo.";
      setMsgs(p=>[...p,{role:"assistant",content:t}]);
      const newPlan=parsePlanFromAI(t);
      if(newPlan)setWeekPlan(newPlan);
    }catch{setMsgs(p=>[...p,{role:"assistant",content:"Error de conexión. Intenta de nuevo 🔄"}])}
    setLoading(false);
  };

  const fetchRecipe=async(mealName)=>{
    setRecipe(null);setRecipeLoading(true);
    try{
      const r=await fetch("/api/chat",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({max_tokens:2000,system:RECIPE_PROMPT,messages:[{role:"user",content:`Dame la receta completa de: ${mealName}`}]})
      });
      const d=await r.json();
      const raw=d.content?.find(b=>b.type==="text")?.text||"";
      const cleaned=raw.replace(/```json|```/g,"").trim();
      const parsed=JSON.parse(cleaned);
      setRecipe(parsed);
    }catch(err){
      setRecipe({name:mealName,time:"20 min",servings:1,kcal:400,protein:30,carbs:40,fat:15,ingredients:["Error al cargar ingredientes"],steps:["No se pudo cargar la receta. Intenta de nuevo."],tips:["Usa el chat para pedir esta receta directamente."]});
    }
    setRecipeLoading(false);
  };

  const searchOpenFoodFacts=async(foodName)=>{
    try{
      const terms=foodName.toLowerCase().split(" ").slice(0,3).join("+");
      const r=await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(terms)}&search_simple=1&action=process&json=1&page_size=3`);
      const d=await r.json();
      if(d.products?.length>0){
        const p=d.products[0];
        const n=p.nutriments||{};
        if(n["energy-kcal_100g"]){
          return {source:"Open Food Facts",product:p.product_name||foodName,kcal_100g:Math.round(n["energy-kcal_100g"]||0),protein_100g:Math.round(n.proteins_100g||0),carbs_100g:Math.round(n.carbohydrates_100g||0),fat_100g:Math.round(n.fat_100g||0)};
        }
      }
    }catch{}
    return null;
  };

  const logFood=async(foodText,imageBase64=null)=>{
    setFoodLogLoading(true);
    try{
      const messages=[{role:"user",content:imageBase64
        ?[{type:"image",source:{type:"base64",media_type:"image/jpeg",data:imageBase64}},{type:"text",text:"Analiza esta foto de comida. Identifica todos los alimentos visibles y estima las calorías y macros de una porción típica. Responde SOLO en JSON válido sin markdown ni backticks. Formato: {\"food\":\"nombre corto de lo que ves\",\"kcal\":000,\"protein\":00,\"carbs\":00,\"fat\":00}"}]
        :foodText}];
      const r=await fetch("/api/chat",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({max_tokens:500,
          system:`Eres un calculador de calorías experto. Respondes SOLO en JSON válido sin markdown ni backticks. Formato exacto: {"food":"nombre corto","kcal":000,"protein":00,"carbs":00,"fat":00}. Estima cantidades típicas de una porción si no se especifican.`,
          messages})
      });
      const d=await r.json();
      const raw=d.content?.find(b=>b.type==="text")?.text||"";
      const cleaned=raw.replace(/```json|```/g,"").trim();
      const aiResult=JSON.parse(cleaned);

      const offData=await searchOpenFoodFacts(aiResult.food);

      const entry={
        ...aiResult,
        time:new Date().toLocaleTimeString("es-CL",{hour:"2-digit",minute:"2-digit"}),
        fromPhoto:!!imageBase64,
        verified:!!offData,
        offData
      };
      setFoodLog(prev=>[...prev,entry]);
      setCalsConsumed(prev=>prev+aiResult.kcal);
    }catch{
      const fallback={food:foodText||"Comida (foto)",kcal:300,protein:15,carbs:30,fat:10,time:new Date().toLocaleTimeString("es-CL",{hour:"2-digit",minute:"2-digit"}),fromPhoto:!!imageBase64,verified:false,offData:null};
      setFoodLog(prev=>[...prev,fallback]);
      setCalsConsumed(prev=>prev+300);
    }
    setFoodLogLoading(false);
    setShowFoodLog(false);
  };

  // ===== RECIPE MODAL =====
  const RecipeModal=()=>{
    if(!recipeLoading&&!recipe)return null;
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:20,animation:"fadeIn .25s"}} onClick={()=>{setRecipe(null);setRecipeLoading(false)}}>
        <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:24,width:"100%",maxWidth:520,maxHeight:"85vh",overflowY:"auto",animation:"slideUp .35s ease-out",position:"relative"}}>
          {recipeLoading?(
            <div style={{padding:60,textAlign:"center"}}>
              <div style={{width:40,height:40,border:"3px solid #dcfce7",borderTopColor:"#22c55e",borderRadius:"50%",animation:"spin .8s linear infinite",margin:"0 auto 16px"}}/>
              <div style={{fontSize:15,color:"#6b7280",fontWeight:500}}>Preparando tu receta...</div>
              <div style={{fontSize:13,color:"#9ca3af",marginTop:4}}>NutriIA está cocinando los detalles</div>
            </div>
          ):(
            <>
              {/* Header */}
              <div style={{padding:"28px 28px 0",position:"relative"}}>
                <button onClick={()=>setRecipe(null)} style={{position:"absolute",top:16,right:16,width:32,height:32,borderRadius:10,border:"none",background:"#f3f4f6",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,color:"#6b7280"}}>✕</button>
                <div style={{display:"inline-block",padding:"4px 12px",borderRadius:8,background:"#f0fdf4",color:"#16a34a",fontSize:11,fontWeight:600,marginBottom:10}}>RECETA</div>
                <h2 style={{fontSize:22,fontWeight:700,color:"#1f2937",margin:"0 0 12px",paddingRight:40}}>{recipe.name}</h2>
                <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
                  {[{icon:"⏱",label:recipe.time},{icon:"👤",label:`${recipe.servings} porción`},{icon:"🔥",label:`${recipe.kcal} kcal`}].map((t,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:5,fontSize:13,color:"#6b7280",fontWeight:500}}><span>{t.icon}</span>{t.label}</div>
                  ))}
                </div>
              </div>

              {/* Macros bar */}
              <div style={{display:"flex",gap:10,padding:"16px 28px",margin:"16px 0 0"}}>
                {[{label:"Proteínas",val:`${recipe.protein}g`,color:"#22c55e",bg:"#f0fdf4"},{label:"Carbos",val:`${recipe.carbs}g`,color:"#f59e0b",bg:"#fefce8"},{label:"Grasas",val:`${recipe.fat}g`,color:"#3b82f6",bg:"#eff6ff"}].map((m,i)=>(
                  <div key={i} style={{flex:1,padding:"10px 12px",borderRadius:12,background:m.bg,textAlign:"center"}}>
                    <div style={{fontSize:18,fontWeight:700,color:m.color}}>{m.val}</div>
                    <div style={{fontSize:11,color:"#6b7280",marginTop:2}}>{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Ingredients */}
              <div style={{padding:"20px 28px 0"}}>
                <h3 style={{fontSize:15,fontWeight:700,color:"#1f2937",margin:"0 0 12px",display:"flex",alignItems:"center",gap:8}}>📋 Ingredientes</h3>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {recipe.ingredients?.map((ing,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 12px",borderRadius:10,background:"#fafdf7",fontSize:14,color:"#374151"}}>
                      <div style={{width:6,height:6,borderRadius:"50%",background:"#22c55e",flexShrink:0}}/>
                      {ing}
                    </div>
                  ))}
                </div>
              </div>

              {/* Steps */}
              <div style={{padding:"24px 28px 0"}}>
                <h3 style={{fontSize:15,fontWeight:700,color:"#1f2937",margin:"0 0 14px",display:"flex",alignItems:"center",gap:8}}>👨‍🍳 Preparación</h3>
                <div style={{display:"flex",flexDirection:"column",gap:12}}>
                  {recipe.steps?.map((step,i)=>(
                    <div key={i} style={{display:"flex",gap:14,alignItems:"flex-start"}}>
                      <div style={{width:28,height:28,borderRadius:10,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:"#16a34a",flexShrink:0}}>{i+1}</div>
                      <p style={{fontSize:14,color:"#374151",lineHeight:1.65,margin:0,paddingTop:4}}>{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tips */}
              {recipe.tips?.length>0&&(
                <div style={{padding:"20px 28px 0"}}>
                  <h3 style={{fontSize:15,fontWeight:700,color:"#1f2937",margin:"0 0 10px",display:"flex",alignItems:"center",gap:8}}>💡 Tips</h3>
                  {recipe.tips.map((tip,i)=>(
                    <div key={i} style={{padding:"8px 14px",borderRadius:10,background:"#fefce8",fontSize:13,color:"#92400e",marginBottom:6,lineHeight:1.5,borderLeft:"3px solid #fbbf24"}}>{tip}</div>
                  ))}
                </div>
              )}

              {/* Footer */}
              <div style={{padding:"20px 28px 28px",marginTop:8}}>
                <button onClick={()=>{setRecipe(null);setDashTab("chat");send(`Dame más variaciones de ${recipe.name}`)}} style={{width:"100%",padding:"12px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(34,197,94,.2)"}}>🤖 Pedir variaciones a NutriIA</button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  // ===== FOOD LOG MODAL =====
  const FoodLogModal=()=>{
    const [foodText,setFoodText]=useState("");
    const [photoPreview,setPhotoPreview]=useState(null);
    const [photoBase64,setPhotoBase64]=useState(null);
    const fileRef=useRef(null);

    const handlePhoto=(e)=>{
      const file=e.target.files?.[0];
      if(!file)return;
      setPhotoPreview(URL.createObjectURL(file));
      const reader=new FileReader();
      reader.onload=()=>{
        const b64=reader.result.split(",")[1];
        setPhotoBase64(b64);
      };
      reader.readAsDataURL(file);
    };

    const canSubmit=(foodText.trim()||photoBase64)&&!foodLogLoading;

    if(!showFoodLog)return null;
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:20,animation:"fadeIn .25s"}} onClick={()=>setShowFoodLog(false)}>
        <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:24,width:"100%",maxWidth:460,maxHeight:"90vh",overflowY:"auto",animation:"slideUp .35s ease-out",padding:32}}>
          <h2 style={{fontSize:20,fontWeight:700,color:"#1f2937",margin:"0 0 6px"}}>➕ Registrar comida</h2>
          <p style={{fontSize:13,color:"#9ca3af",margin:"0 0 20px"}}>Escribe qué comiste o sube una foto para que la IA la analice</p>

          {/* Photo upload area */}
          <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} style={{display:"none"}}/>
          {photoPreview?(
            <div style={{position:"relative",marginBottom:16,borderRadius:16,overflow:"hidden",border:"2px solid #dcfce7"}}>
              <img src={photoPreview} alt="Comida" style={{width:"100%",maxHeight:200,objectFit:"cover",display:"block"}}/>
              <button onClick={()=>{setPhotoPreview(null);setPhotoBase64(null)}} style={{position:"absolute",top:8,right:8,width:28,height:28,borderRadius:8,border:"none",background:"rgba(0,0,0,.5)",color:"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>✕</button>
              <div style={{position:"absolute",bottom:8,left:8,padding:"4px 10px",borderRadius:8,background:"rgba(34,197,94,.9)",color:"#fff",fontSize:11,fontWeight:600}}>📸 Foto lista para analizar</div>
            </div>
          ):(
            <div onClick={()=>fileRef.current?.click()} style={{padding:24,borderRadius:16,border:"2px dashed #dcfce7",background:"#fafdf7",textAlign:"center",cursor:"pointer",marginBottom:16,transition:"all .2s"}} onMouseOver={e=>e.currentTarget.style.borderColor="#86efac"} onMouseOut={e=>e.currentTarget.style.borderColor="#dcfce7"}>
              <div style={{fontSize:28,marginBottom:6}}>📸</div>
              <div style={{fontSize:14,fontWeight:600,color:"#16a34a"}}>Tomar o subir foto</div>
              <div style={{fontSize:12,color:"#9ca3af",marginTop:4}}>La IA analizará tu plato visualmente</div>
            </div>
          )}

          <div style={{display:"flex",alignItems:"center",gap:12,margin:"0 0 16px"}}><div style={{flex:1,height:1,background:"#e5e7eb"}}/><span style={{fontSize:12,color:"#9ca3af"}}>o escribe</span><div style={{flex:1,height:1,background:"#e5e7eb"}}/></div>

          <input value={foodText} onChange={e=>setFoodText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&canSubmit)logFood(foodText,photoBase64)}} placeholder="Ej: Un sándwich de jamón con jugo de naranja" style={{width:"100%",padding:"12px 16px",borderRadius:12,border:"1.5px solid #e5e7eb",fontSize:14,fontFamily:"inherit",color:"#1f2937",boxSizing:"border-box",outline:"none",marginBottom:16}} onFocus={e=>e.target.style.borderColor="#22c55e"} onBlur={e=>e.target.style.borderColor="#e5e7eb"}/>

          {/* Previous logs with verified badge */}
          {foodLog.length>0&&(
            <div style={{marginBottom:16,maxHeight:180,overflowY:"auto"}}>
              <div style={{fontSize:12,color:"#9ca3af",marginBottom:8}}>Registros de hoy</div>
              {foodLog.map((f,i)=>(
                <div key={i} style={{padding:"10px 14px",borderRadius:12,background:"#f8faf5",marginBottom:8,border:"1px solid rgba(34,197,94,.06)"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:f.offData?6:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      {f.fromPhoto&&<span style={{fontSize:12}}>📸</span>}
                      <span style={{fontWeight:600,color:"#1f2937",fontSize:13}}>{f.food}</span>
                      <span style={{color:"#9ca3af",fontSize:12}}>{f.time}</span>
                    </div>
                    <span style={{fontWeight:700,color:"#16a34a",fontSize:13}}>{f.kcal} kcal</span>
                  </div>
                  <div style={{display:"flex",gap:8,fontSize:11,color:"#6b7280",marginBottom:f.offData?6:0}}>
                    <span>P: {f.protein}g</span><span>C: {f.carbs}g</span><span>G: {f.fat}g</span>
                  </div>
                  {f.offData&&(
                    <div style={{padding:"6px 10px",borderRadius:8,background:"#eff6ff",border:"1px solid #dbeafe",fontSize:11,marginTop:4}}>
                      <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:3}}>
                        <span style={{color:"#2563eb",fontWeight:700}}>✓ Verificado</span>
                        <span style={{color:"#6b7280"}}>— {f.offData.source}</span>
                      </div>
                      <div style={{color:"#4b5563"}}>
                        {f.offData.product}: {f.offData.kcal_100g} kcal · P:{f.offData.protein_100g}g · C:{f.offData.carbs_100g}g · G:{f.offData.fat_100g}g <span style={{color:"#9ca3af"}}>(por 100g)</span>
                      </div>
                    </div>
                  )}
                  {!f.offData&&f.verified===false&&(
                    <div style={{fontSize:11,color:"#f59e0b",marginTop:4}}>⚠️ Estimación IA — no se encontró en base de datos</div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setShowFoodLog(false)} style={{flex:1,padding:"12px",borderRadius:12,border:"1px solid #e5e7eb",background:"#fff",color:"#374151",fontSize:14,fontWeight:500,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
            <button onClick={()=>logFood(foodText,photoBase64)} disabled={!canSubmit} style={{flex:1,padding:"12px",borderRadius:12,border:"none",background:canSubmit?"linear-gradient(135deg,#22c55e,#16a34a)":"#e5e7eb",color:canSubmit?"#fff":"#9ca3af",fontSize:14,fontWeight:600,cursor:canSubmit?"pointer":"default",fontFamily:"inherit"}}>
              {foodLogLoading?"Analizando...":photoBase64?"Analizar foto":"Registrar"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ===== LANDING =====
  const Landing=()=>(
    <div style={{minHeight:"100vh",background:"#fafdf7"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Playfair+Display:wght@600;700;800&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:.6}50%{opacity:1}}
        .hbtn:hover{transform:translateY(-2px)!important;box-shadow:0 8px 30px rgba(34,197,94,.35)!important}
        .card:hover{transform:translateY(-6px)!important;box-shadow:0 20px 50px rgba(0,0,0,.1)!important}
        .ftlink:hover{color:#22c55e!important}
      `}</style>
      <nav style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 32px",background:"rgba(250,253,247,.85)",backdropFilter:"blur(16px)",position:"sticky",top:0,zIndex:50,borderBottom:"1px solid rgba(34,197,94,.08)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}><div style={{width:38,height:38,borderRadius:12,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 2px 8px rgba(34,197,94,.15)"}}><Leaf s={22}/></div><span style={{fontFamily:"'Playfair Display'",fontSize:20,fontWeight:700,color:"#14532d"}}>NutriIA</span></div>
        <div style={{display:"flex",gap:28,alignItems:"center",fontSize:14,fontWeight:500,color:"#4b5563"}}>
          <span onClick={()=>document.getElementById("features")?.scrollIntoView({behavior:"smooth"})} style={{cursor:"pointer"}}>Funciones</span>
          <span onClick={()=>document.getElementById("plans")?.scrollIntoView({behavior:"smooth"})} style={{cursor:"pointer"}}>Planes</span>
          <button onClick={()=>{setAuthMode("login");setPage("auth")}} style={{padding:"8px 20px",borderRadius:10,border:"1.5px solid #22c55e",background:"transparent",color:"#16a34a",fontWeight:600,cursor:"pointer",fontSize:14,fontFamily:"inherit"}}>Iniciar sesión</button>
          <button className="hbtn" onClick={()=>{setAuthMode("register");setPage("auth")}} style={{padding:"8px 20px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontWeight:600,cursor:"pointer",fontSize:14,fontFamily:"inherit",transition:"all .2s",boxShadow:"0 4px 16px rgba(34,197,94,.25)"}}>Registrarse</button>
        </div>
      </nav>

      <section style={{padding:"80px 32px 60px",maxWidth:1100,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"center"}}>
        <div style={{animation:"fadeUp .7s ease-out"}}>
          <div style={{display:"inline-block",padding:"6px 14px",borderRadius:20,background:"#dcfce7",color:"#15803d",fontSize:12,fontWeight:600,marginBottom:20,letterSpacing:".5px"}}>NUTRICIÓN INTELIGENTE CON IA</div>
          <h1 style={{fontFamily:"'Playfair Display'",fontSize:52,fontWeight:800,lineHeight:1.1,color:"#0f172a",margin:"0 0 20px"}}>Come mejor.<br/><span style={{color:"#22c55e"}}>Sin complicarte.</span></h1>
          <p style={{fontSize:17,color:"#6b7280",lineHeight:1.7,margin:"0 0 32px",maxWidth:440}}>NutriIA Experto crea planes de comida personalizados con IA. Recetas fáciles, lista de compras automática y un asistente que se adapta a tu vida.</p>
          <div style={{display:"flex",gap:14}}>
            <button className="hbtn" onClick={()=>{setAuthMode("register");setPage("auth")}} style={{padding:"14px 32px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontSize:16,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all .2s",boxShadow:"0 4px 20px rgba(34,197,94,.3)"}}>Comenzar gratis</button>
            <button onClick={()=>document.getElementById("features")?.scrollIntoView({behavior:"smooth"})} style={{padding:"14px 28px",borderRadius:14,border:"1.5px solid #e5e7eb",background:"#fff",color:"#374151",fontSize:16,fontWeight:500,cursor:"pointer",fontFamily:"inherit"}}>Ver funciones</button>
          </div>
          <div style={{display:"flex",gap:24,marginTop:32,fontSize:13,color:"#9ca3af"}}><span>✓ Sin tarjeta de crédito</span><span>✓ Plan gratuito</span></div>
        </div>
        <div style={{animation:"fadeUp .7s ease-out .2s both",display:"flex",justifyContent:"center"}}>
          <div style={{width:340,borderRadius:28,overflow:"hidden",background:"#fff",boxShadow:"0 20px 60px rgba(0,0,0,.08),0 0 0 1px rgba(34,197,94,.08)",transform:"rotate(2deg)"}}>
            <div style={{padding:16,background:"linear-gradient(135deg,#f0fdf4,#ecfdf5)",borderBottom:"1px solid rgba(34,197,94,.1)"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}><div style={{width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center"}}><Leaf s={18}/></div><div><div style={{fontSize:14,fontWeight:700,color:"#14532d"}}>NutriIA Experto</div><div style={{fontSize:11,color:"#6b7280"}}>En línea</div></div></div>
            </div>
            <div style={{padding:16,display:"flex",flexDirection:"column",gap:10}}>
              <div style={{background:"#f3f4f6",borderRadius:"14px 14px 14px 4px",padding:"10px 14px",fontSize:13,color:"#374151",maxWidth:"85%",lineHeight:1.5}}>¡Hola Carlos! Tu plan semanal está listo 🎉</div>
              <div style={{background:"#f3f4f6",borderRadius:"14px 14px 14px 4px",padding:"10px 14px",fontSize:13,color:"#374151",maxWidth:"85%",lineHeight:1.5}}>📅 <strong>Lunes</strong><br/>🌅 Avena con plátano — 350kcal<br/>🍽 Pollo con arroz — 520kcal<br/>🌙 Salmón al horno — 450kcal</div>
              <div style={{alignSelf:"flex-end",background:"linear-gradient(135deg,#22c55e,#16a34a)",borderRadius:"14px 14px 4px 14px",padding:"10px 14px",fontSize:13,color:"#fff",maxWidth:"75%"}}>Dame la receta del salmón</div>
              <div style={{display:"flex",gap:4,padding:"4px 0"}}>{[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:"#86efac",animation:`pulse 1.2s ease-in-out ${i*.15}s infinite`}}/>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" style={{padding:"80px 32px",background:"#fff"}}>
        <div style={{maxWidth:1000,margin:"0 auto",textAlign:"center"}}>
          <h2 style={{fontFamily:"'Playfair Display'",fontSize:36,fontWeight:700,color:"#0f172a",margin:"0 0 12px"}}>Todo lo que necesitas</h2>
          <p style={{fontSize:16,color:"#6b7280",margin:"0 0 50px"}}>Funcionalidades diseñadas para simplificar tu alimentación</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:24}}>
            {[
              {icon:"M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",title:"Plan semanal IA",desc:"Planes de 7 días generados por IA con desayuno, almuerzo, cena y snacks."},
              {icon:"M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",title:"Recetas paso a paso",desc:"Toca cualquier plato y obtén ingredientes y preparación detallada con IA."},
              {icon:"M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z",title:"Lista de compras",desc:"Lista automática organizada por categorías con todo lo que necesitas."},
              {icon:"M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z",title:"Chat con IA",desc:"Asistente que recoge tus datos y genera tu plan personalizado conversando."},
              {icon:"M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",title:"Contador de calorías",desc:"Registra lo que comes y visualiza tu progreso hacia tus metas."},
              {icon:"M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",title:"Personalización total",desc:"Se adapta a tus alergias, preferencias y tiempo disponible para cocinar."}
            ].map((f,i)=>(
              <div key={i} className="card" style={{padding:28,borderRadius:20,background:"#fafdf7",border:"1px solid rgba(34,197,94,.08)",textAlign:"left",transition:"all .3s",cursor:"default",animation:`fadeUp .5s ease-out ${i*.08}s both`}}>
                <div style={{width:44,height:44,borderRadius:12,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center",color:"#16a34a",marginBottom:16}}><Ico d={f.icon}/></div>
                <h3 style={{fontSize:16,fontWeight:700,color:"#1f2937",margin:"0 0 8px"}}>{f.title}</h3>
                <p style={{fontSize:14,color:"#6b7280",lineHeight:1.6,margin:0}}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="plans" style={{padding:"80px 32px",background:"#f0fdf4"}}>
        <div style={{maxWidth:1000,margin:"0 auto",textAlign:"center"}}>
          <h2 style={{fontFamily:"'Playfair Display'",fontSize:36,fontWeight:700,color:"#0f172a",margin:"0 0 12px"}}>Elige tu plan</h2>
          <p style={{fontSize:16,color:"#6b7280",margin:"0 0 50px"}}>Comienza gratis y mejora cuando quieras</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:24,alignItems:"start"}}>
            {PLANS_DATA.map((p,i)=>(
              <div key={p.id} className="card" style={{padding:32,borderRadius:24,background:"#fff",border:p.popular?"2px solid #22c55e":"1px solid #e5e7eb",position:"relative",transition:"all .3s",animation:`fadeUp .5s ease-out ${i*.1}s both`}}>
                {p.popular&&<div style={{position:"absolute",top:-12,left:"50%",transform:"translateX(-50%)",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",padding:"4px 16px",borderRadius:20,fontSize:11,fontWeight:700,letterSpacing:".5px"}}>MÁS POPULAR</div>}
                <h3 style={{fontSize:22,fontWeight:700,color:"#1f2937",margin:"8px 0 4px"}}>{p.name}</h3>
                <div style={{fontSize:32,fontWeight:800,color:p.color,margin:"8px 0 20px",fontFamily:"'Playfair Display'"}}>{p.price}</div>
                <div style={{fontSize:12,color:"#9ca3af",marginBottom:20,padding:"6px 12px",background:"#f9fafb",borderRadius:8,display:"inline-block"}}>{p.limit}</div>
                <div style={{textAlign:"left"}}>{p.features.map((f,j)=>(<div key={j} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"8px 0",fontSize:14,color:"#4b5563"}}><span style={{color:"#22c55e",fontWeight:700,flexShrink:0}}>✓</span>{f}</div>))}</div>
                <button className="hbtn" onClick={()=>{setPlan(p.id);setAuthMode("register");setPage("auth")}} style={{width:"100%",padding:"12px 0",borderRadius:12,border:"none",background:p.popular?"linear-gradient(135deg,#22c55e,#16a34a)":"#f3f4f6",color:p.popular?"#fff":"#374151",fontSize:15,fontWeight:600,cursor:"pointer",marginTop:24,fontFamily:"inherit",transition:"all .2s",boxShadow:p.popular?"0 4px 16px rgba(34,197,94,.25)":"none"}}>{p.id==="free"?"Comenzar gratis":"Elegir plan"}</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer style={{padding:"40px 32px",background:"#0f172a",color:"#94a3b8",textAlign:"center"}}>
        <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:10,marginBottom:16}}><Leaf s={20} c="#4ade80"/><span style={{fontFamily:"'Playfair Display'",fontSize:18,fontWeight:700,color:"#e2e8f0"}}>NutriIA Experto</span></div>
        <p style={{fontSize:13,margin:"0 0 12px",maxWidth:500,marginLeft:"auto",marginRight:"auto",lineHeight:1.6}}>Nutrición personalizada impulsada por inteligencia artificial.</p>
        <div style={{display:"flex",justifyContent:"center",gap:24,fontSize:13}}><span className="ftlink" style={{cursor:"pointer",transition:"color .2s"}}>Términos</span><span className="ftlink" style={{cursor:"pointer",transition:"color .2s"}}>Privacidad</span><span className="ftlink" style={{cursor:"pointer",transition:"color .2s"}}>Contacto</span></div>
        <p style={{fontSize:11,marginTop:20,color:"#64748b"}}>© 2026 NutriIA Experto</p>
      </footer>
    </div>
  );

  // ===== AUTH =====
  const Auth=()=>(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(160deg,#f0fdf4,#ecfdf5,#f8fafc)",padding:20,fontFamily:"'DM Sans',system-ui,sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}input:focus{outline:none;border-color:#22c55e!important;box-shadow:0 0 0 3px rgba(34,197,94,.12)!important}`}</style>
      <div style={{width:400,animation:"fadeUp .5s ease-out"}}>
        <div style={{textAlign:"center",marginBottom:32,cursor:"pointer"}} onClick={()=>setPage("landing")}><div style={{display:"inline-flex",alignItems:"center",gap:10}}><div style={{width:44,height:44,borderRadius:14,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center"}}><Leaf s={24}/></div><span style={{fontFamily:"'Playfair Display'",fontSize:24,fontWeight:700,color:"#14532d"}}>NutriIA</span></div></div>
        <div style={{background:"#fff",borderRadius:24,padding:36,boxShadow:"0 12px 40px rgba(0,0,0,.06),0 0 0 1px rgba(34,197,94,.06)"}}>
          <h2 style={{fontSize:24,fontWeight:700,color:"#1f2937",margin:"0 0 6px",textAlign:"center"}}>{authMode==="login"?"Bienvenido de vuelta":"Crea tu cuenta"}</h2>
          <p style={{fontSize:14,color:"#9ca3af",margin:"0 0 28px",textAlign:"center"}}>{authMode==="login"?"Ingresa a tu cuenta":"Comienza tu plan personalizado"}</p>
          <button onClick={doLogin} style={{width:"100%",padding:"12px",borderRadius:12,border:"1px solid #e5e7eb",background:"#fff",display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontSize:14,fontWeight:500,color:"#374151",cursor:"pointer",fontFamily:"inherit",marginBottom:20}}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Continuar con Google
          </button>
          <div style={{display:"flex",alignItems:"center",gap:12,margin:"0 0 20px"}}><div style={{flex:1,height:1,background:"#e5e7eb"}}/><span style={{fontSize:12,color:"#9ca3af"}}>o con email</span><div style={{flex:1,height:1,background:"#e5e7eb"}}/></div>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {authMode==="register"&&<div><label style={{fontSize:13,fontWeight:500,color:"#374151",marginBottom:6,display:"block"}}>Nombre</label><input value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})} placeholder="Tu nombre" style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"1.5px solid #e5e7eb",fontSize:14,fontFamily:"inherit",color:"#1f2937",boxSizing:"border-box",transition:"all .2s"}}/></div>}
            <div><label style={{fontSize:13,fontWeight:500,color:"#374151",marginBottom:6,display:"block"}}>Email</label><input type="email" value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})} placeholder="tu@email.com" style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"1.5px solid #e5e7eb",fontSize:14,fontFamily:"inherit",color:"#1f2937",boxSizing:"border-box",transition:"all .2s"}}/></div>
            <div><label style={{fontSize:13,fontWeight:500,color:"#374151",marginBottom:6,display:"block"}}>Contraseña</label><input type="password" value={authForm.pass} onChange={e=>setAuthForm({...authForm,pass:e.target.value})} placeholder="••••••••" style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"1.5px solid #e5e7eb",fontSize:14,fontFamily:"inherit",color:"#1f2937",boxSizing:"border-box",transition:"all .2s"}}/></div>
            <button onClick={doLogin} style={{width:"100%",padding:"13px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginTop:4,boxShadow:"0 4px 16px rgba(34,197,94,.25)"}}>{authMode==="login"?"Iniciar sesión":"Crear cuenta"}</button>
          </div>
          <p style={{textAlign:"center",fontSize:13,color:"#9ca3af",marginTop:20}}>{authMode==="login"?"¿No tienes cuenta? ":"¿Ya tienes cuenta? "}<span onClick={()=>setAuthMode(authMode==="login"?"register":"login")} style={{color:"#22c55e",fontWeight:600,cursor:"pointer"}}>{authMode==="login"?"Regístrate":"Inicia sesión"}</span></p>
        </div>
        {plan!=="free"&&<div style={{textAlign:"center",marginTop:16,fontSize:13,color:"#6b7280",background:"rgba(255,255,255,.6)",padding:"10px 16px",borderRadius:12}}>Plan seleccionado: <strong style={{color:"#22c55e"}}>{PLANS_DATA.find(p=>p.id===plan)?.name}</strong></div>}
      </div>
    </div>
  );

  // ===== DASHBOARD =====
  const Dashboard=()=>{
    const calTarget=2000;
    const calPct=Math.min((calsConsumed/calTarget)*100,100);
    const macros={p:{cur:85,target:120},c:{cur:140,target:220},g:{cur:35,target:55}};

    return(
    <div style={{minHeight:"100vh",display:"flex",fontFamily:"'DM Sans',system-ui,sans-serif",background:"#f8faf5"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}.si:hover{background:rgba(34,197,94,.08)!important}.mealcard:hover{transform:translateY(-3px)!important;box-shadow:0 8px 24px rgba(0,0,0,.08)!important;border-color:rgba(34,197,94,.3)!important}`}</style>

      <aside style={{width:220,background:"#fff",borderRight:"1px solid rgba(34,197,94,.08)",padding:"20px 12px",display:"flex",flexDirection:"column",position:"sticky",top:0,height:"100vh",boxSizing:"border-box"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"0 8px",marginBottom:32}}><div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center"}}><Leaf s={18}/></div><span style={{fontFamily:"'Playfair Display'",fontSize:17,fontWeight:700,color:"#14532d"}}>NutriIA</span></div>
        {[{id:"overview",label:"Resumen",icon:"M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"},{id:"chat",label:"Chat IA",icon:"M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"},{id:"plan",label:"Plan semanal",icon:"M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"},{id:"profile",label:"Mi perfil",icon:"M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"}].map(item=>(
          <div key={item.id} className="si" onClick={()=>setDashTab(item.id)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:10,cursor:"pointer",marginBottom:4,transition:"all .15s",background:dashTab===item.id?"rgba(34,197,94,.1)":"transparent",color:dashTab===item.id?"#16a34a":"#6b7280",fontWeight:dashTab===item.id?600:400,fontSize:14}}><Ico d={item.icon} s={18}/>{item.label}</div>
        ))}
        <div style={{flex:1}}/>
        <div style={{padding:12,borderRadius:12,background:"#f0fdf4",margin:"0 4px"}}><div style={{fontSize:11,color:"#6b7280",marginBottom:4}}>Plan actual</div><div style={{fontSize:14,fontWeight:700,color:"#16a34a"}}>{PLANS_DATA.find(p=>p.id===plan)?.name}</div>{plan==="free"&&<button onClick={()=>setPlan("plus")} style={{width:"100%",marginTop:8,padding:6,borderRadius:8,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Mejorar plan</button>}</div>
        <div className="si" onClick={()=>{setUser(null);setPage("landing");setMsgs([])}} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:10,cursor:"pointer",marginTop:12,color:"#9ca3af",fontSize:14,transition:"all .15s"}}><Ico d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" s={18}/>Cerrar sesión</div>
      </aside>

      <main style={{flex:1,padding:28,overflowY:"auto"}}>
        <div style={{maxWidth:900,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:28}}>
            <div><h1 style={{fontSize:26,fontWeight:700,color:"#1f2937",margin:0}}>Hola, {user?.name} 👋</h1><p style={{fontSize:14,color:"#9ca3af",margin:"4px 0 0"}}>Tu resumen nutricional de hoy</p></div>
            <div style={{fontSize:13,color:"#6b7280",background:"#fff",padding:"8px 16px",borderRadius:10,border:"1px solid #e5e7eb"}}>{new Date().toLocaleDateString("es-CL",{weekday:"long",day:"numeric",month:"long"})}</div>
          </div>

          {/* OVERVIEW */}
          {dashTab==="overview"&&<>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:24,animation:"fadeUp .4s"}}>
              <div style={{background:"#fff",borderRadius:20,padding:24,border:"1px solid rgba(34,197,94,.08)"}}>
                <div style={{fontSize:13,color:"#9ca3af",marginBottom:8}}>Calorías hoy</div>
                <div style={{display:"flex",alignItems:"baseline",gap:4}}><span style={{fontSize:32,fontWeight:700,color:"#1f2937"}}>{calsConsumed}</span><span style={{fontSize:14,color:"#9ca3af"}}>/ {calTarget} kcal</span></div>
                <div style={{height:6,background:"#f3f4f6",borderRadius:10,marginTop:12,overflow:"hidden"}}><div style={{height:"100%",width:`${calPct}%`,background:"linear-gradient(90deg,#22c55e,#16a34a)",borderRadius:10,transition:"width .5s"}}/></div>
              </div>
              <div style={{background:"#fff",borderRadius:20,padding:24,border:"1px solid rgba(34,197,94,.08)"}}>
                <div style={{fontSize:13,color:"#9ca3af",marginBottom:12}}>Macros del día</div>
                {[{l:"Proteínas",c:macros.p,cl:"#22c55e"},{l:"Carbos",c:macros.c,cl:"#f59e0b"},{l:"Grasas",c:macros.g,cl:"#3b82f6"}].map((m,i)=>(<div key={i} style={{marginBottom:i<2?10:0}}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#6b7280",marginBottom:3}}><span>{m.l}</span><span>{m.c.cur}/{m.c.target}g</span></div><div style={{height:5,background:"#f3f4f6",borderRadius:10,overflow:"hidden"}}><div style={{height:"100%",width:`${(m.c.cur/m.c.target)*100}%`,background:m.cl,borderRadius:10}}/></div></div>))}
              </div>
              <div style={{background:"#fff",borderRadius:20,padding:24,border:"1px solid rgba(34,197,94,.08)"}}>
                <div style={{fontSize:13,color:"#9ca3af",marginBottom:8}}>Racha</div>
                <div style={{fontSize:32,fontWeight:700,color:"#22c55e"}}>7 días 🔥</div>
                <div style={{fontSize:13,color:"#6b7280",marginTop:8}}>¡Llevas una semana cumpliendo tu plan!</div>
              </div>
            </div>

            <div style={{display:"flex",gap:10,marginBottom:24,animation:"fadeUp .4s .1s both"}}>
              <button onClick={()=>setDashTab("chat")} style={{padding:"10px 20px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 2px 12px rgba(34,197,94,.2)"}}>💬 Hablar con NutriIA</button>
              <button onClick={()=>setDashTab("plan")} style={{padding:"10px 20px",borderRadius:12,border:"1px solid #e5e7eb",background:"#fff",color:"#374151",fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"inherit"}}>📅 Ver plan semanal</button>
              <button onClick={()=>setShowFoodLog(true)} style={{padding:"10px 20px",borderRadius:12,border:"1px solid #e5e7eb",background:"#fff",color:"#374151",fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"inherit"}}>➕ Registrar comida</button>
            </div>

            {/* Today meals - clickable */}
            <div style={{background:"#fff",borderRadius:20,padding:24,border:"1px solid rgba(34,197,94,.08)",animation:"fadeUp .4s .2s both"}}>
              <h3 style={{fontSize:16,fontWeight:700,color:"#1f2937",margin:"0 0 16px"}}>📅 Comidas de hoy — Toca un plato para ver la receta</h3>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
                {(weekPlan[new Date().getDay()===0?6:new Date().getDay()-1]||weekPlan[0]).meals.map((m,i)=>(
                  <div key={i} className="mealcard" onClick={()=>fetchRecipe(m.name)} style={{padding:18,borderRadius:16,background:"#f0fdf4",border:"1.5px solid rgba(34,197,94,.1)",cursor:"pointer",transition:"all .25s"}}>
                    <div style={{fontSize:11,color:"#22c55e",fontWeight:600,marginBottom:8}}>{m.type}</div>
                    <div style={{fontSize:14,fontWeight:600,color:"#1f2937",marginBottom:6}}>{m.name}</div>
                    <div style={{fontSize:12,color:"#6b7280"}}>🔥 {m.kcal} kcal</div>
                    <div style={{fontSize:11,color:"#16a34a",marginTop:8,fontWeight:500}}>Toca para ver receta →</div>
                  </div>
                ))}
              </div>
            </div>
          </>}

          {/* CHAT */}
          {dashTab==="chat"&&(
            <div style={{background:"#fff",borderRadius:20,border:"1px solid rgba(34,197,94,.08)",overflow:"hidden",height:"calc(100vh - 140px)",display:"flex",flexDirection:"column",animation:"fadeUp .4s"}}>
              <div style={{padding:"16px 20px",borderBottom:"1px solid #f3f4f6",display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center"}}><Leaf s={18}/></div>
                <div><div style={{fontSize:14,fontWeight:700,color:"#14532d"}}>NutriIA Experto</div><div style={{fontSize:11,color:"#22c55e"}}>En línea</div></div>
              </div>
              <div ref={chatRef} style={{flex:1,overflowY:"auto",padding:20,display:"flex",flexDirection:"column",gap:14}}>
                {msgs.map((m,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",gap:8,alignItems:"flex-end"}}>
                    {m.role==="assistant"&&<div style={{width:28,height:28,borderRadius:8,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><svg width="14" height="14" viewBox="0 0 28 28" fill="none"><path d="M7 24C7 24 4 18 8 12C12 6 20 4 24 4C24 4 24 12 20 18C16 24 7 24 7 24Z" fill="#22c55e"/></svg></div>}
                    <div style={{maxWidth:"75%",padding:"11px 15px",fontSize:14,lineHeight:1.6,borderRadius:m.role==="user"?"16px 16px 4px 16px":"16px 16px 16px 4px",background:m.role==="user"?"linear-gradient(135deg,#22c55e,#16a34a)":"#f3f4f6",color:m.role==="user"?"#fff":"#1f2937",wordBreak:"break-word"}} dangerouslySetInnerHTML={{__html:md(m.content)}}/>
                  </div>
                ))}
                {loading&&<div style={{display:"flex",gap:8,alignItems:"flex-end"}}><div style={{width:28,height:28,borderRadius:8,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center"}}><svg width="14" height="14" viewBox="0 0 28 28" fill="none"><path d="M7 24C7 24 4 18 8 12C12 6 20 4 24 4C24 4 24 12 20 18C16 24 7 24 7 24Z" fill="#22c55e"/></svg></div><div style={{padding:"12px 18px",borderRadius:"16px 16px 16px 4px",background:"#f3f4f6"}}><div style={{display:"flex",gap:4}}>{[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:"#86efac",animation:`bounce 1.2s ease-in-out ${i*.15}s infinite`}}/>)}</div></div></div>}
                {msgs.length===1&&!loading&&(
                  <div style={{display:"flex",flexWrap:"wrap",gap:8,paddingLeft:36}}>
                    {["Quiero bajar de peso","Ganar masa muscular","Comer más saludable","Soy deportista"].map((q,i)=>(
                      <button key={i} onClick={()=>send(q)} style={{padding:"8px 16px",borderRadius:20,border:"1px solid #dcfce7",background:"rgba(220,252,231,.4)",color:"#15803d",fontSize:13,cursor:"pointer",fontFamily:"inherit",transition:"all .2s"}}>{q}</button>
                    ))}
                  </div>
                )}
              </div>
              <ChatInput onSend={send} disabled={loading}/>
            </div>
          )}

          {/* PLAN SEMANAL - clickable meals */}
          {dashTab==="plan"&&(
            <div style={{animation:"fadeUp .4s"}}>
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:6}}>
                <h2 style={{fontSize:20,fontWeight:700,color:"#1f2937",margin:0}}>📅 Plan semanal</h2>
                {weekPlan!==WEEK_PLAN&&<span style={{padding:"3px 10px",borderRadius:8,background:"#dcfce7",color:"#15803d",fontSize:11,fontWeight:600}}>Personalizado por IA</span>}
              </div>
              <p style={{fontSize:13,color:"#9ca3af",margin:"0 0 20px"}}>Toca cualquier plato para ver la receta completa con ingredientes y preparación</p>
              <div style={{display:"flex",flexDirection:"column",gap:16}}>
                {weekPlan.map((d,i)=>(
                  <div key={i} style={{background:"#fff",borderRadius:20,padding:22,border:"1px solid rgba(34,197,94,.08)"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:40,height:40,borderRadius:12,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"#16a34a"}}>{d.short}</div>
                        <span style={{fontSize:16,fontWeight:700,color:"#1f2937"}}>{d.day}</span>
                      </div>
                      <span style={{fontSize:13,fontWeight:600,color:"#6b7280",background:"#f3f4f6",padding:"4px 12px",borderRadius:8}}>{d.kcal} kcal</span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
                      {d.meals.map((m,j)=>(
                        <div key={j} className="mealcard" onClick={()=>fetchRecipe(m.name)} style={{padding:14,borderRadius:14,background:["#f0fdf4","#fefce8","#eff6ff"][j],border:"1.5px solid transparent",cursor:"pointer",transition:"all .25s"}}>
                          <div style={{fontSize:11,fontWeight:600,color:["#15803d","#a16207","#1d4ed8"][j],marginBottom:6}}>{m.type}</div>
                          <div style={{fontSize:13.5,fontWeight:600,color:"#1f2937",marginBottom:4,lineHeight:1.4}}>{m.name}</div>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                            <span style={{fontSize:12,color:"#6b7280"}}>🔥 {m.kcal} kcal</span>
                            <span style={{fontSize:11,color:"#16a34a",fontWeight:600}}>Ver receta →</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:20,display:"flex",gap:10}}>
                <button onClick={()=>setDashTab("chat")} style={{padding:"10px 20px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>🤖 Pedir nuevo plan con IA</button>
                <button onClick={()=>{setDashTab("chat");setTimeout(()=>send("Genera mi lista de compras semanal completa basándote en el plan de 7 días"),100)}} style={{padding:"10px 20px",borderRadius:12,border:"1px solid #e5e7eb",background:"#fff",color:"#374151",fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"inherit"}}>🛒 Generar lista de compras</button>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {dashTab==="profile"&&(
            <div style={{animation:"fadeUp .4s",maxWidth:500}}>
              <h2 style={{fontSize:20,fontWeight:700,color:"#1f2937",margin:"0 0 20px"}}>👤 Mi perfil</h2>
              <div style={{background:"#fff",borderRadius:20,padding:28,border:"1px solid rgba(34,197,94,.08)"}}>
                <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:28,paddingBottom:20,borderBottom:"1px solid #f3f4f6"}}>
                  <div style={{width:56,height:56,borderRadius:16,background:"linear-gradient(135deg,#dcfce7,#bbf7d0)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,fontWeight:700,color:"#16a34a"}}>{user?.name?.[0]?.toUpperCase()}</div>
                  <div><div style={{fontSize:18,fontWeight:700,color:"#1f2937"}}>{user?.name}</div><div style={{fontSize:13,color:"#9ca3af"}}>{user?.email}</div></div>
                </div>
                {[{l:"Plan actual",v:PLANS_DATA.find(p=>p.id===plan)?.name},{l:"Objetivo",v:"Por definir con IA"},{l:"Calorías diarias",v:"2,000 kcal"},{l:"Miembro desde",v:"Abril 2026"}].map((r,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"12px 0",borderBottom:i<3?"1px solid #f9fafb":"none"}}><span style={{fontSize:14,color:"#6b7280"}}>{r.l}</span><span style={{fontSize:14,fontWeight:600,color:"#1f2937"}}>{r.v}</span></div>
                ))}
                {plan!=="full"&&<button onClick={()=>setPlan(plan==="free"?"plus":"full")} style={{width:"100%",padding:12,borderRadius:12,border:"none",background:"linear-gradient(135deg,#22c55e,#16a34a)",color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",marginTop:20}}>⬆️ Mejorar a {plan==="free"?"Plus":"Full"}</button>}
              </div>
            </div>
          )}
        </div>
      </main>
      <RecipeModal/>
      <FoodLogModal/>
    </div>
  )};

  return(
    <div style={{fontFamily:"'DM Sans',system-ui,sans-serif"}}>
      {page==="landing"&&<Landing/>}
      {page==="auth"&&<Auth/>}
      {page==="dashboard"&&<Dashboard/>}
    </div>
  );
}
