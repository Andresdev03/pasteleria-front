import { fireEvent, render, screen } from '@testing-library/react';
import Carrito from './Carrito';

describe('Carrito (props y eventos)', () => {
    const resumenVacio = { subtotal: 0, descuento: 0, total: 0, porcentajeDescuento: 0 };
    const items = [
        { codigo: 'PG001', nombre: 'Brownie Sin Gluten', precio: 4000, stock: 30, cantidad: 1 },
        { codigo: 'PI001', nombre: 'Mousse de Chocolate', precio: 5000, stock: 2, cantidad: 2 }
    ];
    const resumen = { subtotal: 14000, descuento: 7000, total: 7000, porcentajeDescuento: 50 };

    function dibujar(props = {}) {
        const manejadores = {
            onCambiar: jasmine.createSpy('onCambiar'),
            onEliminar: jasmine.createSpy('onEliminar'),
            onVaciar: jasmine.createSpy('onVaciar'),
            onConfirmar: jasmine.createSpy('onConfirmar')
        };
        render(<Carrito items={items} resumen={resumen} mensaje={null} {...manejadores} {...props} />);
        return manejadores;
    }

    it('muestra "El carrito está vacío." cuando no hay items', () => {
        dibujar({ items: [], resumen: resumenVacio });
        expect(screen.getByText('El carrito está vacío.')).toBeTruthy();
    });

    it('lista cada item con su cantidad y subtotal', () => {
        dibujar();
        expect(screen.getByText('Brownie Sin Gluten (x1)')).toBeTruthy();
        expect(screen.getByText('Mousse de Chocolate (x2)')).toBeTruthy();
        expect(screen.getByText('$10.000 CLP')).toBeTruthy();
    });

    it('muestra el resumen calculado por el backend, con el porcentaje de descuento', () => {
        dibujar();
        expect(document.getElementById('subtotal').textContent).toBe('14.000');
        expect(document.getElementById('descuento').textContent).toBe('7.000');
        expect(document.getElementById('total').textContent).toBe('7.000');
        expect(screen.getByText(/Descuento \(50 %\)/)).toBeTruthy();
    });

    it('avisa al componente padre cuando se usan los botones', () => {
        const m = dibujar();
        fireEvent.click(screen.getByRole('button', { name: 'Agregar una unidad de Brownie Sin Gluten' }));
        fireEvent.click(screen.getByRole('button', { name: 'Quitar una unidad de Brownie Sin Gluten' }));
        fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[1]);
        fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }));
        fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));

        expect(m.onCambiar.calls.allArgs()).toEqual([['PG001', 1], ['PG001', -1]]);
        expect(m.onEliminar).toHaveBeenCalledOnceWith('PI001');
        expect(m.onVaciar).toHaveBeenCalled();
        expect(m.onConfirmar).toHaveBeenCalled();
    });

    it('deshabilita "+" cuando la cantidad llega al stock disponible', () => {
        dibujar();
        expect(screen.getByRole('button', { name: 'Agregar una unidad de Mousse de Chocolate' }).disabled).toBeTrue();
        expect(screen.getByRole('button', { name: 'Agregar una unidad de Brownie Sin Gluten' }).disabled).toBeFalse();
    });

    it('muestra el mensaje con el estilo de éxito o de error', () => {
        const { rerender } = render(<Carrito items={[]} resumen={resumenVacio}
            mensaje={{ tipo: 'exito', contenido: 'Pedido #1 confirmado.' }} />);
        expect(screen.getByText('Pedido #1 confirmado.').className).toBe('mensaje-exito');

        rerender(<Carrito items={[]} resumen={resumenVacio} mensaje={{ tipo: 'error', contenido: 'Stock insuficiente.' }} />);
        expect(screen.getByText('Stock insuficiente.').className).toBe('mensaje-error');
    });
});
