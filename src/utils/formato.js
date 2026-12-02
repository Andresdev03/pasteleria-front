// Formatea un monto en pesos chilenos con separador de miles: 45000 -> "45.000".
export function formatoPesos(valor) {
    return Number(valor).toLocaleString('es-CL');
}
