import { fireEvent, render, screen } from '@testing-library/react';
import ProductoCard from './ProductoCard';

describe('ProductoCard (props)', () => {
    const producto = { codigo: 'TC001', nombre: 'Torta Cuadrada de Chocolate', categoria: 'Tortas Cuadradas', precio: 45000, stock: 10 };

    it('muestra nombre, precio, categoría y stock recibidos por props', () => {
        render(<ProductoCard producto={producto} onAgregar={() => { }} />);
        expect(screen.getByRole('heading', { name: 'Torta Cuadrada de Chocolate' })).toBeTruthy();
        expect(screen.getByText('$45.000 CLP')).toBeTruthy();
        expect(screen.getByText('Tortas Cuadradas')).toBeTruthy();
        expect(screen.getByText('Stock: 10')).toBeTruthy();
    });

    it('llama a onAgregar con el producto al presionar "Agregar al carrito"', () => {
        const onAgregar = jasmine.createSpy('onAgregar');
        render(<ProductoCard producto={producto} onAgregar={onAgregar} />);
        fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));
        expect(onAgregar).toHaveBeenCalledOnceWith(producto);
    });

    it('deshabilita el botón y muestra "Agotado" cuando no hay stock', () => {
        const onAgregar = jasmine.createSpy('onAgregar');
        render(<ProductoCard producto={{ ...producto, stock: 0 }} onAgregar={onAgregar} />);
        const boton = screen.getByRole('button', { name: 'Agotado' });
        expect(boton.disabled).toBeTrue();
        fireEvent.click(boton);
        expect(onAgregar).not.toHaveBeenCalled();
    });
});
