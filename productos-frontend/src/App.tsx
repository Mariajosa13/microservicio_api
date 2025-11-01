import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [productos, setProductos] = useState([]);
  const [message, setMessage] = useState('');

  const API_URL = "http://localhost:3000/productos";

  const fetchProductos = async () => {
    try {
      const res = await axios.get(API_URL); 
      console.log(res.data);
      setProductos(res.data.productos || res.data);
    } catch (error) {
      console.error('Error al obtener productos:', error);
    }
  };

  useEffect(() => {
    fetchProductos();
    const interval = setInterval(fetchProductos, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre || !precio) return alert('Todos los campos son obligatorios');

    try {
      const res = await axios.post(API_URL, { nombre, precio: Number(precio) });
      setMessage(`✅ Producto "${res.data.nombre}" agregado correctamente.`);
      setNombre("");
      setPrecio("");
      fetchProductos(); // ✅ nombre corregido
    } catch (error) {
      console.log("Error al agregar el producto.", error);
    }
  };

  return (
    <div className="container py-5">
      <h2 className="text-center mb-4">Gestión de Productos</h2>
      <div className="row">
        <div className="col-md-4">
          <div className="card shadow p-3">
            <h4 className="mb-3 text-center">Agregar Producto</h4>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Nombre</label>
                <input
                  type="text"
                  className="form-control"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Manzana"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Precio</label>
                <input
                  type="number"
                  className="form-control"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  placeholder="Ej. 5000"
                />
              </div>
              <button type="submit" className="btn btn-primary w-100">
                Registrar
              </button>
            </form>
            {message && <div className="alert alert-success mt-3">{message}</div>}
          </div>
        </div>

        <div className="col-md-8">
          <div className="card shadow p-3">
            <h4 className="mb-3 text-center">Lista de Productos</h4>
            <table className="table table-striped table-hover">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Precio</th>
                  <th>Creado</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(productos) && productos.length > 0 ? (
                  productos.map((p) => (
                    <tr key={p._id}>
                      <td>{p.nombre}</td>
                      <td>${p.precio}</td>
                      <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center">
                      No hay productos disponibles
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
