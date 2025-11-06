import { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import Swal from "sweetalert2";

function App() {
  const [productoActualizar, setProductoActualizar] = useState(null);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoPrecio, setNuevoPrecio] = useState('');
  const [showUpdateForm, setShowUpdateForm] = useState(false);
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

  const abrirActualizarProducto = (producto) => {
    setProductoActualizar(producto);
    setNuevoNombre(producto.nombre);
    setNuevoPrecio(producto.precio);
    setShowUpdateForm(true);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!nuevoNombre || !nuevoPrecio) return;
    
    try {
      const res = await axios.put(`${API_URL}/${productoActualizar._id}`, {
        nombre: nuevoNombre,
        precio: Number(nuevoPrecio),
    });

    setMessage(`✅ Producto "${res.data.nombre}" actualizado correctamente.`);
    fetchProductos();
    setShowUpdateForm(false);
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    setMessage("❌ Error al actualizar producto.");
  }
};

const handleDelete = async (id) => {
  const result = await Swal.fire({
    title: "¿Está seguro?",
    text: "¡No podrás revertir esto!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    reverseButtons: true
  });

  // Si el usuario cancela, salimos
  if (!result.isConfirmed) {
    Swal.fire("Cancelado", "El producto está a salvo :)", "error");
    return;
  }

  try {
    await axios.delete(`${API_URL}/${id}`);
    setMessage("✅ Producto eliminado correctamente.");
    fetchProductos(); // refresca la lista
    
    Swal.fire("Eliminado", "El producto ha sido eliminado.", "success");
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    setMessage("❌ Error al eliminar producto.");
    Swal.fire("Error", "No se pudo eliminar el producto.", "error");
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
              <button type="submit" className="btn btn-succes w-100">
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
                    <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Eliminar</button>
                    </td>
                    <td>
                      <button className="btn btn-info btn-sm" onClick={() => abrirActualizarProducto({ _id: p._id, nombre: p.nombre, precio: p.precio })}>
                        Actualizar
                      </button>
                    </td>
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
      {showUpdateForm && (
  <div className="modal show d-block" tabIndex="-1">
    <div className="modal-dialog">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">Actualizar Producto</h5>
          <button
            type="button"
            className="btn-close"
            onClick={() => setShowUpdateForm(false)}
          ></button>
        </div>
        <form onSubmit={handleUpdateSubmit}>
          <div className="modal-body">
            <div className="mb-3">
              <label className="form-label">Nombre</label>
              <input
                type="text"
                className="form-control"
                value={nuevoNombre}
                onChange={(e) => setNuevoNombre(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Precio</label>
              <input
                type="number"
                className="form-control"
                value={nuevoPrecio}
                onChange={(e) => setNuevoPrecio(e.target.value)}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowUpdateForm(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              Actualizar
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
)}
    </div>

    
  );
}

export default App;
