import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, onSnapshot, query, doc } from 'firebase/firestore';
import { 
  Trophy, Play, CheckCircle2, XCircle, Clock, BarChart3, 
  ArrowLeft, Sparkles, LayoutDashboard, ChevronRight, AlertCircle,
  Lightbulb,
  Zap,
  ShieldAlert,
  Flame,
  Moon,
  Sun,
} from 'lucide-react';


// Configuración Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBuYXDt-QjwI1eqD4_xEJnbb2tqTiOlakY",
  authDomain: "r-pass-16768.firebaseapp.com",
  projectId: "r-pass-16768",
  storageBucket: "r-pass-16768.firebasestorage.app",
  messagingSenderId: "981312869522",
  appId: "1:981312869522:web:1a2967cd69e6a755c2c24b",
  measurementId: "G-7KTE9FERRZ"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "r-pass-dgac";

const triggerHaptic = (ms = 50) => {
  if (navigator?.vibrate) navigator.vibrate(ms);
};

const toggleDarkMode = () => {
  triggerHaptic(50);
  setDarkMode(v => !v);
};




// BANCO COMPLETO DE 100 PREGUNTAS (DGAC SEPTIEMBRE 2024)
const BANCO_PREGUNTAS_REALES = [
  { id: 1, mod: "Meteo", q: "AL AUMENTAR LA ALTURA, LA DENSIDAD DEL AIRE DISMINUYE", options: ["VERDADERO", "FALSO"], correct: 0, exp: "A mayor altitud, la presión disminuye, lo que hace que las moléculas de aire se expandan y la densidad baje." },
  { id: 2, mod: "Seguridad", q: "PREVIO AL VUELO ES RESPONSABILIDAD DEL OPERADOR DETERMINAR SI EL RPA ESTÁ EN CONDICIONES SEGURAS.", options: ["VERDADERO", "FALSO"], correct: 0, exp: "Es responsabilidad primaria del operador asegurar la aeronavegabilidad antes del despegue." },
  { id: 3, mod: "DAN 151", q: "PASOS PARA OBTENCIÓN DE PERMISO DE VUELO SOBRE ÁREA POBLADA:", options: ["SÓLO PERMISO DEL DUEÑO", "SOLICITUD DGAC, CARTA DEL DUEÑO, ANÁLISIS DE RIESGO Y KMZ", "INFORMAR AL CENTRO DE CONTROL", "SOLO NECESITA KMZ"], correct: 1, exp: "Se requiere un expediente completo con análisis de riesgo y autorizaciones según DAN 151." },
  { id: 4, mod: "Aerodinámica", q: "LA FUERZA QUE IMPULSA LA AERONAVE HACIA ADELANTE SE DENOMINA:", options: ["SUSTENTACIÓN", "PESO", "EMPUJE", "RESISTENCIA"], correct: 2, exp: "El empuje o tracción es la fuerza motriz que vence la resistencia al avance." },
  { id: 5, mod: "Meteo", q: "EN EL METAR '04/03', LA TEMPERATURA DEL PUNTO DE ROCÍO ES:", options: ["4 GRADOS", "3 GRADOS", "7 GRADOS", "1 GRADO"], correct: 1, exp: "En el código METAR, el segundo valor tras la barra es el punto de rocío." },
  { id: 6, mod: "DAN 151", q: "LA DURACIÓN DE LA CREDENCIAL DE OPERADOR DE RPA ES DE:", options: ["12 MESES", "24 MESES", "36 MESES", "60 MESES"], correct: 1, exp: "La vigencia estándar de la credencial otorgada por la DGAC es de 2 años." },
  { id: 7, mod: "DAN 91", q: "DISTANCIA MÍNIMA PARA OPERAR EN PROXIMIDADES DE AERÓDROMOS:", options: ["2 KM", "5 KM", "8 KM", "10 KM"], correct: 2, exp: "La restricción general es de 8 km (5 NM) para proteger el tráfico tripulado." },
  { id: 8, mod: "Aerodinámica", q: "SI SE EXCEDE EL ÁNGULO CRÍTICO DE ATAQUE, EL ALA ENTRA EN:", options: ["ASCENSO RÁPIDO", "PÉRDIDA (STALL)", "VELOCIDAD DE CRUCERO", "ESTABILIDAD"], correct: 1, exp: "Al exceder este ángulo, el flujo de aire se desprende y la sustentación cae bruscamente." },
  { id: 9, mod: "Meteo", q: "CAPA DE LA ATMÓSFERA DONDE OCURREN LOS FENÓMENOS METEOROLÓGICOS:", options: ["ESTRATÓSFERA", "TROPOSFERA", "MESÓSFERA", "EXÓSFERA"], correct: 1, exp: "La troposfera contiene el vapor de agua y los cambios climáticos." },
  { id: 10, mod: "Seguridad", q: "UN RPA DE 5 KG SOBRE UNA MULTITUD REQUIERE DISPOSITIVO DE SEGURIDAD (PARACAÍDAS):", options: ["SÍ", "NO"], correct: 0, exp: "Las operaciones sobre áreas pobladas exigen mitigación de riesgos catastróficos." },
  { id: 11, mod: "DAN 151", q: "DURANTE LA OPERACIÓN, EL PILOTO DEBE PORTAR:", options: ["MANUAL DEL DRON", "CREDENCIAL Y AUTORIZACIÓN DE VUELO", "SÓLO CÉDULA IDENTIDAD", "FACTURA DE COMPRA"], correct: 1, exp: "Son los documentos que validan la legalidad del vuelo ante fiscalización." },
  { id: 12, mod: "DAN 91", q: "¿TIENEN LAS AERONAVES TRIPULADAS PRIORIDAD SOBRE LOS RPA?", options: ["SÍ, SIEMPRE", "SÓLO SI SON COMERCIALES", "NO, EL RPA TIENE PRIORIDAD", "SÓLO EN EMERGENCIAS"], correct: 0, exp: "Regla básica: el dron siempre cede el paso a aeronaves tripuladas." },
  { id: 13, mod: "Aerodinámica", q: "PUNTO DONDE SE APLICA LA FUERZA DE SUSTENTACIÓN:", options: ["CENTRO DE GRAVEDAD", "CENTRO DE PRESIÓN", "BORDE DE SALIDA", "FOCO"], correct: 1, exp: "El centro de presión es el punto donde actúa la resultante aerodinámica." },
  { id: 14, mod: "Meteo", q: "EN UN METAR, 'NOSIG' SIGNIFICA:", options: ["NO HAY SEÑAL", "SIN CAMBIOS SIGNIFICATIVOS PREVISTOS", "NIEBLA", "SIN VIENTO"], correct: 1, exp: "Indica que no se esperan cambios meteorológicos importantes en las próximas 2 horas." },
  { id: 15, mod: "DAN 151", q: "PESO MÁXIMO DE DESPEGUE BAJO DAN 151 EN ÁREAS POBLADAS:", options: ["6 KG", "25 KG", "50 KG", "10 KG"], correct: 1, exp: "La norma regula hasta 25 kg para operaciones de interés público en zonas pobladas." },
  { id: 16, mod: "Seguridad", q: "EL VUELO VLOS SIGNIFICA:", options: ["VUELO POR INSTRUMENTOS", "VUELO CON VISIÓN DIRECTA DEL OPERADOR", "VUELO AUTÓNOMO", "VUELO NOCTURNO"], correct: 1, exp: "Visual Line of Sight: mantener el contacto visual directo con la aeronave." },
  { id: 17, mod: "DAN 91", q: "EL RPA NO DEBE REPRESENTAR PELIGRO PARA:", options: ["PERSONAS O PROPIEDAD EN SUPERFICIE", "SÓLO OTRAS AERONAVES", "SÓLO EL PILOTO", "ANIMALES SALVAJES"], correct: 0, exp: "La seguridad de terceros en tierra es una prioridad de la reglamentación." },
  { id: 18, mod: "Meteo", q: "EL MOVIMIENTO VERTICAL DEL AIRE SE DENOMINA:", options: ["VIENTO", "CORRIENTE", "RÁFAGA", "BRISA"], correct: 1, exp: "El viento es horizontal; los movimientos verticales son corrientes (térmicas)." },
  { id: 19, mod: "Aerodinámica", q: "LAS CUATRO FUERZAS EN VUELO SON:", options: ["PESO, EMPUJE, SUSTENTACIÓN Y RESISTENCIA", "VELOCIDAD, MASA, GIRO Y CALOR", "GRAVEDAD, VIENTO, POTENCIA Y FRICCIÓN", "INERCIA, PESO, CARGA Y EMPUJE"], correct: 0, exp: "Son las fuerzas que definen el equilibrio de cualquier aeronave." },
  { id: 20, mod: "DAN 151", q: "LA TARJETA DE REGISTRO DEL RPA ES OBLIGATORIA:", options: ["SÍ", "SÓLO SI ES PROFESIONAL", "SÓLO SI PESA MÁS DE 10 KG", "NO"], correct: 0, exp: "Toda aeronave bajo DAN 151 debe estar inscrita en el registro institucional de la DGAC." },
  { id: 21, mod: "DAN 151", q: "ALTURA MÁXIMA DE OPERACIÓN PERMITIDA:", options: ["120 METROS (400 PIES)", "150 METROS", "200 METROS", "SIN LÍMITE"], correct: 0, exp: "Límite estándar para separar el tráfico RPA del tripulado." },
  { id: 22, mod: "Meteo", q: "EL BARÓMETRO SIRVE PARA MEDIR:", options: ["VIENTO", "HUMEDAD", "PRESIÓN ATMOSFÉRICA", "TEMPERATURA"], correct: 2, exp: "Fundamental para el cálculo de altitud y conocimiento del clima." },
  { id: 23, mod: "Seguridad", q: "SI PIERDE EL CONTACTO VISUAL CON EL RPA DEBE:", options: ["ESPERAR", "RECUPERAR LA LÍNEA DE VISIÓN O ATERRIZAR SEGÚN PROCEDIMIENTO", "SUBIR MÁS ALTO", "CERRAR LOS OJOS"], correct: 1, exp: "Si se pierde VLOS, la operación deja de ser segura." },
  { id: 24, mod: "Aerodinámica", q: "LA SUSTENTACIÓN SE GENERA POR:", options: ["DIFERENCIA DE PRESIÓN ENTRE EXTRADÓS E INTRADÓS", "SOLO POR LA POTENCIA DEL MOTOR", "POR EL PESO DEL AIRE", "POR LA GRAVEDAD"], correct: 0, exp: "Explicado por el principio de Bernoulli y la tercera ley de Newton." },
  { id: 25, mod: "DAN 151", q: "¿QUÉ ES UN ÁREA POBLADA?", options: ["CIUDADES O ASENTAMIENTOS HUMANOS", "ZONAS RURALES VACÍAS", "SÓLO SANTIAGO", "SÓLO AEROPUERTOS"], correct: 0, exp: "Cualquier zona con concentración de personas y estructuras." },
  { id: 26, mod: "DAN 91", q: "TIEMPO DE ABSTINENCIA DE ALCOHOL ANTES DE VOLAR:", options: ["2 HORAS", "8 HORAS", "24 HORAS", "12 HORAS"], correct: 1, exp: "Norma de seguridad aeronáutica para evitar deterioro de facultades." },
  { id: 27, mod: "Meteo", q: "METAR 'SKC' SIGNIFICA:", options: ["CIELO DESPEJADO", "NUBES BAJAS", "TORMENTA", "NIEBLA"], correct: 0, exp: "Sky Clear: ausencia total de nubes." },
  { id: 28, mod: "Seguridad", q: "EL FAILSAFE DEBE CONFIGURARSE PARA:", options: ["VOLAR MÁS LEJOS", "VOLVER A CASA O ATERRIZAR ANTE PÉRDIDA DE MANDO", "HACER PIRUETAS", "APAGAR EL DRON EN EL AIRE"], correct: 1, exp: "Es el mecanismo de seguridad ante pérdida de señal." },
  { id: 29, mod: "DAN 151", q: "EL PARACAÍDAS ES OBLIGATORIO PARA OPERAR SOBRE PERSONAS:", options: ["SÍ", "SÓLO SI EL PILOTO QUIERE", "SÓLO EN VUELOS DE NOCHE", "NO"], correct: 0, exp: "Es un requisito técnico de mitigación de daños en zonas pobladas." },
  { id: 30, mod: "Aerodinámica", q: "MOVIMIENTO SOBRE EL EJE LONGITUDINAL:", options: ["CABECEO", "ALABEO", "GUIÑADA", "GIRO"], correct: 1, exp: "Es el movimiento de inclinación lateral (Roll)." },
  { id: 31, mod: "Meteo", q: "GRADIENTE TÉRMICO VERTICAL ESTÁNDAR:", options: ["1°C / 1000 FT", "2°C / 1000 FT", "5°C / 1000 FT", "3°C / 500 FT"], correct: 1, exp: "La temperatura baja 2°C por cada 1000 pies de ascenso." },
  { id: 32, mod: "DAN 91", q: "¿QUIÉN ES RESPONSABLE FINAL DE LA OPERACIÓN?", options: ["DGAC", "EL PILOTO A DISTANCIA", "EL FABRICANTE", "EL DUEÑO DEL CAMPO"], correct: 1, exp: "El piloto al mando tiene la autoridad y responsabilidad final." },
  { id: 33, mod: "DAN 151", q: "DISTANCIA MÍNIMA A INCENDIOS FORESTALES:", options: ["1 KM", "3 KM", "8 KM (5 NM)", "10 KM"], correct: 2, exp: "Para no interferir con aviones cisterna y helicópteros de emergencia." },
  { id: 34, mod: "Aerodinámica", q: "EFECTO DEL VIENTO DE COLA EN EL DESPEGUE:", options: ["ACORTA LA PISTA", "ALERGA LA DISTANCIA DE DESPEGUE", "NO AFECTA", "SUBE MÁS RÁPIDO"], correct: 1, exp: "Reduce la velocidad relativa del aire, necesitando más espacio para generar sustentación." },
  { id: 35, mod: "Seguridad", q: "TRANSPORTE SEGURO DE BATERÍAS LIPO:", options: ["TOTALMENTE CARGADAS", "BOLSAS IGNÍFUGAS LIPO-SAFE", "EN EL BOLSILLO", "CON AGUA"], correct: 1, exp: "Previene incendios por cortocircuito o daño físico." },
  { id: 36, mod: "DAN 151", q: "SOLICITUD DE VUELO CON ANTICIPACIÓN DE:", options: ["24 HORAS", "5 DÍAS HÁBILES", "10 DÍAS HÁBILES", "1 MES"], correct: 1, exp: "Plazo administrativo mínimo para coordinar espacio aéreo." },
  { id: 37, mod: "Meteo", q: "VISIBILIDAD EN NIEBLA ES MENOR A:", options: ["1000 METROS", "5000 METROS", "8000 METROS", "100 METROS"], correct: 0, exp: "Si es mayor a 1000m se considera neblina o bruma." },
  { id: 38, mod: "Aerodinámica", q: "MOVIMIENTO SOBRE EL EJE VERTICAL:", options: ["ALABEO", "CABECEO", "GUIÑADA", "ASCENSO"], correct: 2, exp: "La guiñada (Yaw) es el giro de la nariz a los lados." },
  { id: 39, mod: "DAN 91", q: "¿SE PUEDEN LANZAR OBJETOS DESDE UN RPA?", options: ["SÍ", "SÓLO SI SON LIVIANOS", "NO, SALVO AUTORIZACIÓN", "SÓLO EN EL CAMPO"], correct: 2, exp: "Prohibido por riesgo a personas y navegación aérea." },
  { id: 40, mod: "Seguridad", q: "EL ÍNDICE Kp SE REFIERE A:", options: ["PRESIÓN", "ACTIVIDAD GEOMAGNÉTICA", "VIENTO", "LLUVIA"], correct: 1, exp: "Afecta la precisión del GPS y la brújula electrónica." },
  { id: 41, mod: "Meteo", q: "CAVOK SIGNIFICA:", options: ["VIENTO FUERTE", "BUEN TIEMPO Y VISIBILIDAD", "TORMENTA", "NIEVE"], correct: 1, exp: "Ceiling and Visibility OK." },
  { id: 42, mod: "Seguridad", q: "DESORIENTACIÓN ESPACIAL ES:", options: ["PERDER EL DRON", "INCAPACIDAD DE PERCIBIR POSICIÓN Y ACTITUD", "FALLA DE GPS", "FATIGA"], correct: 1, exp: "Fallo sensorial peligroso para el piloto." },
  { id: 43, mod: "DAN 151", q: "¿ES OBLIGATORIO EL SEGURO DE DAÑOS?", options: ["SÍ", "NO", "SÓLO PARA EMPRESAS", "SÓLO SI PESA MÁS DE 5 KG"], correct: 0, exp: "Requisito legal para cubrir responsabilidad civil." },
  { id: 44, mod: "Aerodinámica", q: "EFECTO SUELO OCURRE A:", options: ["ALTURAS GRANDES", "BAJA ALTURA (CERCANO A ENVERGADURA)", "SÓLO EN EL MAR", "VUELO NOCTURNO"], correct: 1, exp: "Aumenta sustentación al comprimirse el aire contra el suelo." },
  { id: 45, mod: "Meteo", q: "NUBES CUMULONIMBUS INDICAN:", options: ["BUEN TIEMPO", "TORMENTAS Y TURBULENCIA", "NIEBLA ALTA", "CALOR"], correct: 1, exp: "Nubes de gran desarrollo vertical muy peligrosas." },
  { id: 46, mod: "DAN 91", q: "ZONAS PROHIBIDAS DE VUELO:", options: ["PLAZAS", "RECINTOS MILITARES Y CÁRCELES", "PLAYAS", "BOSQUES"], correct: 1, exp: "Restricción por seguridad nacional." },
  { id: 47, mod: "Seguridad", q: "VORTEX RING STATE ES PELIGROSO EN:", options: ["DESPEGUE", "DESCENSOS VERTICALES RÁPIDOS", "VUELO NIVELADO", "GIROS"], correct: 1, exp: "El dron entra en su propia turbulencia y cae." },
  { id: 48, mod: "DAN 151", q: "PLAZO PARA NOTIFICAR ACCIDENTE:", options: ["12 HORAS", "48 HORAS", "7 DÍAS", "24 HORAS"], correct: 1, exp: "Obligatorio ante sucesos que afecten seguridad." },
  { id: 49, mod: "Aerodinámica", q: "SI EL PESO EXCEDE LA SUSTENTACIÓN:", options: ["SUBE", "BAJA", "SE DETIENE", "ACELERA"], correct: 1, exp: "Fuerzas desequilibradas hacia abajo." },
  { id: 50, mod: "Meteo", q: "VCFG SIGNIFICA:", options: ["NIEBLA EN LA VECINDAD", "VISIBILIDAD CLARA", "VIENTO FUERTE", "GRANIZO"], correct: 0, exp: "Indica niebla cerca pero no en el punto exacto." },
  { id: 51, mod: "Seguridad", q: "LA FATIGA PRODUCE:", options: ["MEJOR CONCENTRACIÓN", "MENOR TIEMPO DE REACCIÓN", "VISIÓN TÚNEL Y ERRORES", "MÁS ENERGÍA"], correct: 2, exp: "Deterioro de capacidades psicomotoras." },
  { id: 52, mod: "DAN 91", q: "NOTAM ES:", options: ["REGLAMENTO", "AVISO CON INFORMACIÓN TEMPORAL CRÍTICA", "MODELO DE DRON", "CÓDIGO DE RADIO"], correct: 1, exp: "Notice to Airmen." },
  { id: 53, mod: "Meteo", q: "HUMEDAD RELATIVA SE MIDE EN:", options: ["GRADOS", "PORCENTAJE", "KILOS", "NUDOS"], correct: 1, exp: "Cantidad de vapor en relación al máximo posible." },
  { id: 54, mod: "Aerodinámica", q: "TIMÓN DE DIRECCIÓN CONTROLA:", options: ["ALABEO", "CABECEO", "GUIÑADA", "PESO"], correct: 2, exp: "Movimiento sobre el eje vertical." },
  { id: 55, mod: "DAN 151", q: "VUELO NOCTURNO REQUIERE:", options: ["SÓLO BUENA VISTA", "LUCES DE NAVEGACIÓN Y AUTORIZACIÓN", "SÓLO CÁMARA TÉRMICA", "ESTÁ PROHIBIDO"], correct: 1, exp: "Condiciones especiales de visibilidad y permiso." },
  { id: 56, mod: "Seguridad", q: "CRM SIGNIFICA:", options: ["CARGA DE MOTOR", "GESTIÓN DE RECURSOS DE TRIPULACIÓN", "CÓDIGO DE RADIO", "CONTROL REMOTO"], correct: 1, exp: "Optimización del trabajo humano y técnico." },
  { id: 57, mod: "Meteo", q: "GUST EN METAR SIGNIFICA:", options: ["VIENTO CALMO", "RÁFAGA", "LLUVIA", "NUBES"], correct: 1, exp: "Incremento súbito de la velocidad del viento." },
  { id: 58, mod: "DAN 91", q: "PRIORIDAD DE PASO:", options: ["DRON SOBRE AVIÓN", "AVIÓN SOBRE DRON", "IGUALDAD", "DEPENDE DEL TAMAÑO"], correct: 1, exp: "La aviación tripulada manda." },
  { id: 59, mod: "Aerodinámica", q: "RESISTENCIA INDUCIDA ES:", options: ["POR EL MOTOR", "SUBPRODUCTO DE LA SUSTENTACIÓN", "POR LA FORMA", "POR LA GRAVEDAD"], correct: 1, exp: "Se genera en las puntas del ala al crear sustentación." },
  { id: 60, mod: "Seguridad", q: "SI APARECE AVIÓN TRIPULADO:", options: ["ACERCARSE", "DESCENDER Y LIBERAR ESPACIO", "SUBIR", "SEGUIR"], correct: 1, exp: "Evitar colisión es la máxima prioridad." },
  { id: 61, mod: "DAN 151", q: "DELIMITAR ÁREA DE VUELO SIRVE PARA:", options: ["QUE NO ESCAPE EL DRON", "SEGURIDAD DE TERCEROS EN TIERRA", "SÓLO ESTÉTICA", "ORDENAR BATERÍAS"], correct: 1, exp: "Controlar el acceso a la zona de riesgo." },
  { id: 62, mod: "Meteo", q: "BKN SIGNIFICA:", options: ["DESPEJADO", "NUBLADO (5-7 OCTAS)", "CUBIERTO", "POCO NUBOSO"], correct: 1, exp: "Broken: cielo muy cubierto pero con claros." },
  { id: 63, mod: "Aerodinámica", q: "MOVIMIENTO SOBRE EJE LATERAL:", options: ["ALABEO", "CABECEO", "GUIÑADA", "PITCH"], correct: 1, exp: "Es el cabeceo (Pitch)." },
  { id: 64, mod: "DAN 91", q: "VELOCIDAD LÍMITE RECOMENDADA:", options: ["50 NUDOS", "87 NUDOS", "150 NUDOS", "30 NUDOS"], correct: 1, exp: "Límite estándar de seguridad operacional." },
  { id: 65, mod: "Seguridad", q: "CONCIENCIA SITUACIONAL ES:", options: ["SABER DÓNDE ESTOY", "SABER QUÉ PASA, POR QUÉ Y QUÉ PASARÁ", "MIRAR EL CELULAR", "TENER GPS"], correct: 1, exp: "Entendimiento total del entorno de vuelo." },
  { id: 66, mod: "Meteo", q: "PRESIÓN ESTÁNDAR NIVEL MAR:", options: ["1013.2 HPA", "900 HPA", "1026 HPA", "1000 HPA"], correct: 0, exp: "Valor ISA de referencia." },
  { id: 67, mod: "Aerodinámica", q: "ÁNGULO DE ATAQUE ES ENTRE:", options: ["ALA Y SUELO", "CUERDA ALAR Y VIENTO RELATIVO", "MOTOR Y COLA", "GPS Y NORTE"], correct: 1, exp: "Define la capacidad de sustentación." },
  { id: 68, mod: "DAN 151", q: "REGISTRO DE VUELO (BITÁCORA):", options: ["NO ES NECESARIO", "OBLIGATORIO REGISTRAR TIEMPOS Y MANTENCIÓN", "SÓLO SI HAY ACCIDENTE", "SÓLO PARA DRONES DJI"], correct: 1, exp: "Requisito para trazabilidad de la aeronave." },
  { id: 69, mod: "Seguridad", q: "INCENDIO LIPO SE APAGA CON:", options: ["AGUA", "ARENA O EXTINTOR CLASE D/ABC", "SOPLANDO", "MANTA COMÚN"], correct: 1, exp: "El litio reacciona mal con el agua." },
  { id: 70, mod: "Meteo", q: "DZ EN METAR:", options: ["NIEBLA", "LLOVIZNA", "LLUVIA", "TORMENTA"], correct: 1, exp: "Drizzle: llovizna fina." },
  { id: 71, mod: "DAN 91", q: "FPV SIN OBSERVADOR:", options: ["ESTÁ PERMITIDO", "ESTÁ PROHIBIDO", "SÓLO EN CARRERAS", "SÓLO SI TIENE SENSORES"], correct: 1, exp: "Se requiere siempre mantener VLOS (directo o con spotter)." },
  { id: 72, mod: "Aerodinámica", q: "RESISTENCIA PARÁSITA:", options: ["AYUDA A VOLAR", "POR FRICCIÓN Y FORMA", "DADA POR EL PESO", "POR EL VIENTO"], correct: 1, exp: "Resistencia que no genera sustentación." },
  { id: 73, mod: "Seguridad", q: "IMSAFE EVALÚA:", options: ["EL DRON", "EL ESTADO DEL PILOTO", "EL CLIMA", "LAS BATERÍAS"], correct: 1, exp: "Checklist de salud y estado mental del piloto." },
  { id: 74, mod: "DAN 151", q: "DISTANCIA A AERÓDROMOS NO CONTROLADOS:", options: ["1 KM", "3 KM (2 NM)", "8 KM", "10 KM"], correct: 1, exp: "Mínimo de seguridad para evitar tráfico local." },
  { id: 75, mod: "Meteo", q: "VIENTO 09015KT:", options: ["DEL NORTE", "DEL ESTE A 15 NUDOS", "DEL OESTE", "CALMO"], correct: 1, exp: "090 grados es el Este." },
  { id: 76, mod: "Aerodinámica", q: "ESTABILIDAD LATERAL ASOCIADA A:", options: ["CABECEO", "ALABEO", "GUIÑADA", "MOTOR"], correct: 1, exp: "Estabilidad en el eje longitudinal (alabeo)." },
  { id: 77, mod: "Seguridad", q: "EFECTO DEL FRÍO EN LIPO:", options: ["MÁS POTENCIA", "MENOR RENDIMIENTO Y VOLTAJE", "NADA", "EXPLOSIÓN"], correct: 1, exp: "Ralentiza la química interna de la celda." },
  { id: 78, mod: "DAN 151", q: "EDAD MÍNIMA OPERADOR:", options: ["12 AÑOS", "18 AÑOS", "21 AÑOS", "15 AÑOS"], correct: 1, exp: "La mayoría de edad es el estándar legal." },
  { id: 79, mod: "Meteo", q: "EL VIENTO FLUYE DE:", options: ["BAJA A ALTA PRESIÓN", "ALTA A BAJA PRESIÓN", "SUR A NORTE SIEMPRE", "SOLO EN VERTICAL"], correct: 1, exp: "Buscando el equilibrio de la atmósfera." },
  { id: 80, mod: "DAN 91", q: "ESPACIO AÉREO CLASE G:", options: ["CONTROLADO", "NO CONTROLADO", "PROHIBIDO", "RESERVADO"], correct: 1, exp: "Espacio aéreo donde no se provee control de tránsito." },
  { id: 81, mod: "Seguridad", q: "FLYAWAY: ¿QUÉ HACER?", options: ["ESPERAR", "NOTIFICAR A ATC/TORRE SI HAY RIESGO", "BUSCAR OTRO", "IRSE"], correct: 1, exp: "Es una emergencia de tráfico aéreo." },
  { id: 82, mod: "Aerodinámica", q: "BORDE DE SALIDA:", options: ["PARTE DELANTERA", "PARTE TRASERA DEL ALA", "ARRIBA", "ABAJO"], correct: 1, exp: "Donde el flujo de aire abandona el perfil." },
  { id: 83, mod: "Meteo", q: "TAF ES PRONÓSTICO PARA:", options: ["TODA LA CIUDAD", "UN AERÓDROMO ESPECÍFICO", "UN PAÍS", "EL ESPACIO"], correct: 1, exp: "Terminal Aerodrome Forecast." },
  { id: 84, mod: "DAN 151", q: "CHALECO REFLECTANTE:", options: ["SÓLO MODA", "IDENTIFICAR AL PILOTO AL MANDO", "PARA EL CALOR", "NO SE USA"], correct: 1, exp: "Seguridad y visibilidad del operador." },
  { id: 85, mod: "Seguridad", q: "ALCOHOL EN SANGRE:", options: ["MEJORA EL VUELO", "RETARDA REACCIONES Y JUICIO", "ES PERMITIDO", "DURA 1 HORA"], correct: 1, exp: "Factor de riesgo crítico." },
  { id: 86, mod: "Aerodinámica", q: "MULTIRROTORES GIRAN POR:", options: ["CAMBIO DE RPM EN MOTORES", "MOVIMIENTO DE ALAS", "PESO", "VIENTO"], correct: 0, exp: "Variación de torque y sustentación por motor." },
  { id: 87, mod: "Meteo", q: "WIND SHEAR ES:", options: ["VIENTO SUAVE", "CAMBIO BRUSCO DE DIRECCIÓN/VELOCIDAD", "NUBES ALTAS", "CALOR"], correct: 1, exp: "Cortante de viento, muy peligroso." },
  { id: 88, mod: "DAN 151", q: "EXAMEN PARA CREDENCIAL:", options: ["SÓLO TEÓRICO", "TEÓRICO Y PRÁCTICO", "SÓLO ENTREVISTA", "NO HAY"], correct: 1, exp: "Evaluación integral de conocimientos y pericia." },
  { id: 89, mod: "Seguridad", q: "DISTANCIA DE FRENADO DEPENDE DE:", options: ["SÓLO EL COLOR", "VELOCIDAD, MASA Y VIENTO", "MARCA DEL DRON", "GPS"], correct: 1, exp: "La inercia varía según estas variables físicas." },
  { id: 90, mod: "Meteo", q: "TS EN METAR:", options: ["TORMENTA ELÉCTRICA", "NIEVE", "NIEBLA", "TORNADO"], correct: 0, exp: "Thunderstorm." },
  { id: 91, mod: "Aerodinámica", q: "PERFIL ALAR ASIMÉTRICO:", options: ["TIENE CURVATURA", "ES PLANO", "NO VUELA", "ES CUADRADO"], correct: 0, exp: "Permite mayor sustentación a bajos ángulos de ataque." },
  { id: 92, mod: "DAN 91", q: "PRIORIDAD ANTE PARACAIDISTAS:", options: ["TIENE EL DRON", "TIENE EL PARACAIDISTA", "DEPENDE", "NINGUNO"], correct: 1, exp: "Seguridad de la vida humana siempre primero." },
  { id: 93, mod: "Seguridad", q: "SOBRECARGA DE TRABAJO PROVOCA:", options: ["MÁS VELOCIDAD", "ERRORES Y FIJACIÓN", "MEJOR VUELO", "NADA"], correct: 1, exp: "Saturación del procesamiento cognitivo." },
  { id: 94, mod: "Meteo", q: "NITRÓGENO EN LA ATMÓSFERA:", options: ["21%", "78%", "1%", "50%"], correct: 1, exp: "Componente mayoritario del aire." },
  { id: 95, mod: "DAN 151", q: "ZONA P (PROHIBIDA):", options: ["VUELO LIBRE", "VUELO RESTRINGIDO TOTALMENTE", "SÓLO FIN DE SEMANA", "CON PERMISO MUNICIPAL"], correct: 1, exp: "Zonas de seguridad máxima donde no se vuela." },
  { id: 96, mod: "Aerodinámica", q: "TORQUE SE COMPENSA CON:", options: ["GIRO OPUESTO DE MOTORES (CW/CCW)", "MÁS PESO", "ALAS LARGAS", "BATERÍA GRANDE"], correct: 0, exp: "Anulación de momentos de rotación." },
  { id: 97, mod: "Seguridad", q: "MAINTENANCE LOG ES:", options: ["UN VIDEO", "REGISTRO DE MANTENCIÓN Y REPARACIONES", "DÓNDE SE COMPRÓ", "EL NOMBRE DEL PILOTO"], correct: 1, exp: "Bitácora técnica de la aeronave." },
  { id: 98, mod: "Meteo", q: "SHRA SIGNIFICA:", options: ["NIEVE", "CHUBASCOS DE LLUVIA", "HURACÁN", "CALMA"], correct: 1, exp: "Showers of Rain." },
  { id: 99, mod: "DAN 91", q: "VOLAR BAJO DROGAS ES:", options: ["DELITO Y FALTA GRAVE", "PERMITIDO", "SÓLO SI ES FIN DE SEMANA", "SIN IMPORTANCIA"], correct: 0, exp: "Sancionado por el Código Aeronáutico." },
  { id: 100, mod: "Seguridad", q: "PRE-FLIGHT CHECKLIST INCLUYE:", options: ["SÓLO LIMPIAR", "VERIFICACIÓN TÉCNICA, ENTORNO Y COMUNICACIONES", "VER EL PRECIO", "NADA"], correct: 1, exp: "Procedimiento esencial para evitar fallas en vuelo." }
];

const App = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('panel');
  const [examMode, setExamMode] = useState(false);
  const [history, setHistory] = useState([]);
  const [aiTip, setAiTip] = useState("Cargando tip inteligente...");
  const [loadingTip, setLoadingTip] = useState(false);

  // Estado del Examen
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [examAnswers, setExamAnswers] = useState([]);
  const [savingResult, setSavingResult] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const toggleDarkMode = () => setDarkMode(v => !v);


  const apiKey = ""; 

useEffect(() => {
  const initAuth = async () => {
    await signInAnonymously(auth);
  };

  initAuth();

  const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
  return () => unsubscribe();
}, []);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'artifacts', appId, 'users', user.uid, 'history'));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setHistory(data.sort((a, b) => b.date - a.date));
    }, (err) => console.error("Error Firestore:", err));
  }, [user]);

  const fetchAiTip = async () => {
    setLoadingTip(true);
    const topics = ["Meteorología METAR", "Norma DAN 151 Chile", "Reglas del aire DAN 91", "Aerodinámica básica"];
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Dame un tip corto (máximo 2 frases) para un estudiante de piloto de drones en Chile sobre el tema: ${randomTopic}. Que sea algo útil para el examen DGAC.` }] }]
        })
      });
      const data = await response.json();
      setAiTip(data.candidates?.[0]?.content?.parts?.[0]?.text || "Revisa siempre el clima antes de despegar.");
    } catch (e) {
      setAiTip("Recuerda: Las aeronaves tripuladas siempre tienen prioridad absoluta.");
    } finally {
      setLoadingTip(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'panel') fetchAiTip();
  }, [activeTab]);

  const startExam = (numQuestions = 15) => {
  const shuffled = [...BANCO_PREGUNTAS_REALES].sort(() => 0.5 - Math.random());
  setExamQuestions(shuffled.slice(0, numQuestions));
  setCurrentIdx(0);
  setExamAnswers([]);
  setSelectedAns(null);
  setShowFeedback(false);
  setExamMode(true);
};


 const handleNext = async () => {
  if (savingResult) return;

  const isCorrect = selectedAns === examQuestions[currentIdx].correct;
  const newAnswers = [...examAnswers, { mod: examQuestions[currentIdx].mod, isCorrect }];
  setExamAnswers(newAnswers);

  // Si NO es la última pregunta, avanza normal
  if (currentIdx < examQuestions.length - 1) {
    setCurrentIdx(currentIdx + 1);
    setSelectedAns(null);
    setShowFeedback(false);
    return;
  }

  // ✅ ÚLTIMA PREGUNTA: termina el examen primero (para no quedar en loop)
  const score = (newAnswers.filter(a => a.isCorrect).length / examQuestions.length) * 100;

  const modsPerf = {};
  newAnswers.forEach(a => {
    if (!modsPerf[a.mod]) modsPerf[a.mod] = { total: 0, correct: 0 };
    modsPerf[a.mod].total++;
    if (a.isCorrect) modsPerf[a.mod].correct++;
  });

  setExamMode(false);
  setActiveTab('logros');

  // Luego intenta guardar (si falla, no pasa nada)
  try {
    setSavingResult(true);
    if (user) {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'history'), {
        score,
        date: Date.now(),
        modsPerformance: modsPerf
      });
    }
  } catch (e) {
    console.error("Error guardando en Firestore:", e);
  } finally {
    setSavingResult(false);
  }
};




  // --- UI COMPONENTS ---

  const Panel = () => (
  <div className="p-6 space-y-6 animate-in fade-in">
    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 p-6 opacity-10">
        <Sparkles size={120} />
      </div>

      <h1 className="text-4xl font-black leading-tight">
        Preparación<br />DGAC Chile
      </h1>

    <button
    onClick={toggleDarkMode}
    className="relative z-20 p-3 rounded-2xl bg-white/10 hover:bg-white/20 transition-all text-white border border-white/10 active:scale-90"
    aria-label="Cambiar modo oscuro"
  >
    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
    </button>

      <div className="mt-8 space-y-3">
        <button
          onClick={() => startExam(15)}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl flex items-center justify-between px-6 transition-all active:scale-95 group"
        >
          <div className="flex items-center space-x-3">
            <Zap size={20} className="text-blue-200" />
            <span>Examen Fácil</span>
          </div>
          <span className="text-xs bg-blue-700 px-3 py-1 rounded-full opacity-80 group-hover:opacity-100">
            15 Preg
          </span>
        </button>

        <button
          onClick={() => startExam(30)}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-2xl flex items-center justify-between px-6 transition-all active:scale-95 group"
        >
          <div className="flex items-center space-x-3">
            <ShieldAlert size={20} className="text-indigo-200" />
            <span>Examen Intermedio</span>
          </div>
          <span className="text-xs bg-indigo-700 px-3 py-1 rounded-full opacity-80 group-hover:opacity-100">
            30 Preg
          </span>
        </button>

        <button
          onClick={() => startExam(50)}
          className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-4 rounded-2xl flex items-center justify-between px-6 transition-all active:scale-95 group"
        >
          <div className="flex items-center space-x-3">
            <Flame size={20} className="text-rose-200" />
            <span>Examen Difícil</span>
          </div>
          <span className="text-xs bg-rose-700 px-3 py-1 rounded-full opacity-80 group-hover:opacity-100">
            50 Preg
          </span>
        </button>
      </div>
    </div>

    <section className="grid grid-cols-2 gap-4">
      <div className={`${darkMode ? "bg-white/10 border-white/10 text-white" : "bg-white border-slate-100 text-slate-900"} p-6 rounded-3xl border shadow-sm transition-colors`}>
  <p className={`text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white/60" : "text-slate-400"}`}>
    Último Score
  </p>
  <p className={`text-3xl font-black mt-1 ${darkMode ? "text-white" : "text-slate-800"}`}>
    {history[0]?.score?.toFixed(0) || 0}%
  </p>
</div>

      <div className={`${darkMode ? "bg-white/10 border-white/10 text-white" : "bg-white border-slate-100 text-slate-900"} p-6 rounded-3xl border shadow-sm transition-colors`}>
  <p className={`text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white/60" : "text-slate-400"}`}>
    Intentos
  </p>
  <p className={`text-3xl font-black mt-1 ${darkMode ? "text-white" : "text-slate-800"}`}>
    {history.length}
  </p>
</div>
    </section>

    <section
  className={`p-6 rounded-[2.5rem] relative overflow-hidden border-2 transition-colors
  ${darkMode ? "bg-blue-900/20 border-blue-800/40" : "bg-blue-50 border-blue-100"}`}
>
  <div className={`flex items-center space-x-2 mb-3 ${darkMode ? "text-blue-200" : "text-blue-600"}`}>
    <Lightbulb size={18} className={darkMode ? "" : "fill-blue-600/10"} />
    <span className="text-xs font-black uppercase tracking-widest">Tip de Seguridad</span>
  </div>

  <p className={`text-sm leading-relaxed font-semibold ${darkMode ? "text-blue-100" : "text-blue-900"} ${loadingTip ? "opacity-30" : ""}`}>
    "{aiTip}"
  </p>
</section>

  </div>
);


  const Logros = () => {
    const modsData = useMemo(() => {
      const data = { "DAN 151": 0, "DAN 91": 0, "Meteo": 0, "Aerodinámica": 0, "Seguridad": 0 };
      const counts = { "DAN 151": 0, "DAN 91": 0, "Meteo": 0, "Aerodinámica": 0, "Seguridad": 0 };
      
      history.forEach(session => {
        Object.entries(session.modsPerformance || {}).forEach(([mod, perf]) => {
          if (data[mod] !== undefined) {
            data[mod] += (perf.correct / perf.total) * 100;
            counts[mod]++;
          }
        });
      });

      return Object.keys(data).map(mod => ({
        name: mod,
        val: counts[mod] > 0 ? (data[mod] / counts[mod]) : 0
      }));
    }, [history]);

    return (
      <div className="p-6 space-y-8 animate-in fade-in pb-24">
        <h2 className="text-2xl font-bold text-slate-800">Tu Progreso</h2>
        
        <section className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <h3 className="text-sm font-bold text-slate-400 uppercase mb-6">Evolución de Puntaje</h3>
          <div className="h-40 flex items-end space-x-2">
  {history.slice(0, 10).reverse().map((h, i) => (
    <div key={i} className="flex-1 group relative h-full flex flex-col justify-end">
      <div
        className="bg-blue-600 rounded-t-lg transition-all duration-500 w-full"
        style={{ height: `${Math.max(5, Number(h.score) || 0)}%` }}
      >
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
          {Number(h.score || 0).toFixed(0)}%
        </span>
      </div>
    </div>
  ))}
</div>
          {history.length === 0 && <p className="text-center text-slate-300 py-10">Sin datos aún</p>}
        </section>

        <section className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
          <h3 className="text-sm font-bold text-slate-400 uppercase mb-6">Dominio por Módulo</h3>
          <div className="space-y-4">
            {modsData.map(m => (
              <div key={m.name} className="space-y-2">
                <div className="flex justify-between text-sm font-bold text-slate-700">
                  <span>{m.name}</span>
                  <span>{m.val.toFixed(0)}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-700 ${m.val >= 75 ? 'bg-green-500' : 'bg-amber-500'}`} 
                    style={{ width: `${m.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  const Exam = () => {
    const q = examQuestions[currentIdx];
    if (!q) return null;

    return (
      <div className={`flex flex-col h-full animate-in slide-in-from-right transition-colors ${darkMode ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-900"}`}>
        <header className="bg-white p-4 border-b flex justify-between items-center">
          <button onClick={() => setExamMode(false)} className="p-2 text-slate-400 hover:text-slate-600"><ArrowLeft /></button>
          <div className="text-sm font-black text-blue-600">Pregunta {currentIdx + 1} de {examQuestions.length}</div>
          <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase">{q.mod}</div>
        </header>

        <div className="flex-1 p-6 overflow-y-auto space-y-6">
<div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
  <div
    className="h-full bg-blue-600 transition-all duration-300"
    style={{ width: `${((currentIdx + 1) / examQuestions.length) * 100}%` }}
  />
</div>
          <h3 className="text-xl font-bold text-slate-800 leading-snug uppercase">{q.q}</h3>
          
          <div className="space-y-3">
            {q.options.map((opt, i) => (
              <button 
                key={i}
                disabled={showFeedback}
                onClick={() => setSelectedAns(i)}
                className={`w-full p-5 rounded-2xl text-left border-2 transition-all flex items-center justify-between
                  ${selectedAns === i ? 'border-blue-600 bg-blue-50' : 'border-white bg-white shadow-sm'}
                  ${showFeedback && i === q.correct ? 'border-green-500 bg-green-50' : ''}
                  ${showFeedback && selectedAns === i && i !== q.correct ? 'border-red-500 bg-red-50' : ''}
                `}
              >
                <span className={`font-semibold text-sm ${selectedAns === i ? 'text-blue-700' : 'text-slate-600'}`}>
                  {String.fromCharCode(97 + i)}. {opt}
                </span>
                {showFeedback && i === q.correct && <CheckCircle2 className="text-green-500 flex-shrink-0" size={20} />}
                {showFeedback && selectedAns === i && i !== q.correct && <XCircle className="text-red-500 flex-shrink-0" size={20} />}
              </button>
            ))}
          </div>

          {showFeedback && (
            <div className={`p-5 rounded-2xl animate-in zoom-in border-l-4 ${selectedAns === q.correct ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500'}`}>
              <div className="flex items-center space-x-2 mb-2 font-bold text-sm">
                <AlertCircle size={16} />
                <span>Retroalimentación:</span>
              </div>
              <p className="text-sm leading-relaxed">{q.exp}</p>
            </div>
          )}
        </div>

        <footer className="p-6 bg-white border-t">
          {!showFeedback ? (
            <button 
              disabled={selectedAns === null}
              onClick={() => setShowFeedback(true)}
              className={`w-full py-5 text-white rounded-3xl font-bold disabled:opacity-30 transition-all shadow-xl
${darkMode ? "bg-blue-600" : "bg-slate-900"}`}
            >
              Verificar Respuesta
            </button>
          ) : (
            <button 
  onClick={handleNext}
  disabled={savingResult}
  className="w-full py-5 bg-blue-600 text-white rounded-3xl font-bold flex items-center justify-center space-x-2 shadow-xl shadow-blue-100 disabled:opacity-50"
>
  <span>
    {savingResult 
      ? "Guardando..." 
      : currentIdx === examQuestions.length - 1 
        ? "Finalizar" 
        : "Siguiente Pregunta"}
  </span>
  <ChevronRight size={20} />
</button>

          )}
        </footer>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${darkMode ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900"} font-sans selection:bg-blue-100 p-0 sm:p-4`}>
      <div
  className={`max-w-md mx-auto h-screen sm:h-[800px] shadow-2xl relative flex flex-col overflow-hidden sm:rounded-[3rem] border transition-colors
  ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}
>       
       <main className={`flex-1 overflow-y-auto transition-colors ${darkMode ? "bg-slate-900" : ""}`}>

          {examMode ? <Exam /> : (
            <>
              {activeTab === 'panel' && <Panel />}
              {activeTab === 'logros' && <Logros />}
            </>
          )}
        </main>

        {!examMode && (
          <nav className="border-t bg-white/80 backdrop-blur-lg p-4 px-6 flex justify-center items-center rounded-b-[3rem] gap-2">
            <button 
              onClick={() => setActiveTab('panel')}
              className={`flex-1 flex items-center justify-center space-x-3 py-4 rounded-2xl transition-all ${activeTab === 'panel' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              <LayoutDashboard size={20} />
              <span className="text-xs font-black uppercase tracking-tight">Panel Principal</span>
            </button>
            <button 
              onClick={() => setActiveTab('logros')}
              className={`flex-1 flex items-center justify-center space-x-3 py-4 rounded-2xl transition-all ${activeTab === 'logros' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              <Trophy size={20} />
              <span className="text-xs font-black uppercase tracking-tight">Mis Logros</span>
            </button>
          </nav>
        )}
      </div>

      <style>
        {`
          @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes slide-in-from-right { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
          @keyframes zoom-in { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
          .animate-in { animation-fill-mode: both; }
          .fade-in { animation-name: fade-in; animation-duration: 500ms; }
          .slide-in-from-right { animation-name: slide-in-from-right; animation-duration: 400ms; }
          .zoom-in { animation-name: zoom-in; animation-duration: 300ms; }
        `}
      </style>
    </div>
  );
};

export default App;