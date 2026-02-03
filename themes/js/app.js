
const productosBase = [
  { id: 1, nombre: "Número Sticker Corazón", precio: 3500, cantidad: 0, stock: 10 },
  { id: 2, nombre: "Número Mario", precio: 3800, cantidad: 0, stock: 0 },
  { id: 3, nombre: "Número Toy Story", precio: 3800, cantidad: 0, stock: 5 },
  { id: 4, nombre: "Arbolito de Navidad", precio: 4200, cantidad: 0, stock: 10 },
  { id: 5, nombre: "Animalitos Navideños", precio: 4000, cantidad: 0, stock: 10 },
  { id: 6, nombre: "Arreglo de Boda", precio: 6000, cantidad: 0, stock: 10 },
  { id: 7, nombre: "Arreglo Confirmación", precio: 6000, cantidad: 0, stock: 10 },
  { id: 8, nombre: "Arreglo Bautizo", precio: 6000, cantidad: 0, stock: 10 },
  { id: 9, nombre: "Chimuelo", precio: 5500, cantidad: 0, stock: 10 },
  { id: 10, nombre: "El principito", precio: 5800, cantidad: 0, stock: 10 },
  { id: 11, nombre: "Iron Man", precio: 5800, cantidad: 0, stock: 10 },
  { id: 12, nombre: "Selva", precio: 3000, cantidad: 0, stock: 10 },
  { id: 13, nombre: "Mar", precio: 3000, cantidad: 0, stock: 10 },
  { id: 14, nombre: "Bosque", precio: 3000, cantidad: 0, stock: 10 },
  { id: 15, nombre: "Macetas", precio: 2800, cantidad: 0, stock: 10 },
  { id: 16, nombre: "Zapatillas", precio: 28000, cantidad: 0, stock: 10 },
  { id: 17, nombre: "Cuadro", precio: 18000, cantidad: 0, stock: 10 },
  { id: 18, nombre: "Bandeja", precio: 15000, cantidad: 0, stock: 10 },
];

let productos = JSON.parse(localStorage.getItem("productos")) || productosBase;
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let modalMensajeCont = null;

document.querySelectorAll(".precio").forEach(el => {
  const id = parseInt(el.dataset.id);
  const producto = productosBase.find(p => p.id === id);
  if (producto) {
    el.textContent = `$${producto.precio}`;
  }
});
document.addEventListener("DOMContentLoaded", () => {
  renderCarrito();
  actualizarBtnStock();
  actualizarContadorCarrito();
});


function agregarAlCarrito(id) {
  const producto = productos.find(p => p.id === id);
  if (!producto || producto.stock <= 0) return;

  const item = carrito.find(p => p.id === id);

  if (item) {
    item.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1
    });
  }

  producto.stock--;

  localStorage.setItem("carrito", JSON.stringify(carrito));
  localStorage.setItem("productos", JSON.stringify(productos));

  renderCarrito();
  actualizarBtnStock();
  actualizarContadorCarrito();
}

function renderCarrito() {
  const lista = document.getElementById("listaCarrito");
  const total = document.getElementById("totalCarrito");

  lista.innerHTML = "";

  carrito.forEach((prod, index) => {
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";

    li.innerHTML = `
      <div>
        ${prod.nombre} <br>
        <small>$${prod.precio} x ${prod.cantidad}</small>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="fw-bold">$${prod.precio * prod.cantidad}</span>
        <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${index})">X</button>
      </div>
    `;

    lista.appendChild(li);
  });
  
  const totalCompra = carrito.reduce(
    (acc, prod) => acc + prod.precio * prod.cantidad,
    0
  );

  total.textContent = `Total: $${totalCompra}`;
}

function eliminarProducto(index) {
  const item = carrito[index];
  const producto = productos.find(p => p.id === item.id);

  if (item.cantidad > 1) {
    item.cantidad--;
    producto.stock++;
  } else {
    producto.stock += item.cantidad;
    carrito.splice(index, 1);
  }

  localStorage.setItem("carrito", JSON.stringify(carrito));
  localStorage.setItem("productos", JSON.stringify(productos));

  renderCarrito();
  actualizarBtnStock();
  actualizarContadorCarrito();
}

function vaciarCarrito() {
  const modalCarritoEl = document.getElementById('modalCarrito');
  const modalCarritoInstance = bootstrap.Modal.getInstance(modalCarritoEl);
  if (modalCarritoInstance) {
    modalCarritoInstance.hide();
  }

  if (carrito.length === 0) {
    abrirModal(
      "Carrito vacío",
      "<p>El carrito ya está vacío.</p>",
      [{ texto: "Cerrar", class: "btn btn-secondary", onClick: () => modalMensajeCont.hide() }]
    );
    return;
  }

  abrirModal(
    "Vaciar carrito",
    "<p>¿Estás seguro que querés vaciar el carrito?</p>",
    [
      {
        texto: "Cancelar",
        class: "btn btn-secondary",
        onClick: () => {
            modalMensajeCont.hide();
        }
      },
      {
        texto: "Sí, vaciar",
        class: "btn btn-danger",
        onClick: () => {
          vaciarCarritoConfirmado();
          modalMensajeCont.hide();
        }
      }
    ]
  );
  actualizarContadorCarrito();
}

function vaciarCarritoConfirmado() {
  carrito.forEach(item => {
    const producto = productos.find(p => p.id === item.id);
    if (producto) producto.stock += item.cantidad;
  });

  carrito = [];

  localStorage.removeItem("carrito");
  localStorage.setItem("productos", JSON.stringify(productos));

  renderCarrito();
  actualizarBtnStock();
  actualizarContadorCarrito();
}

function finalizarCompra() {
  const modalCarritoEl = document.getElementById('modalCarrito');
  const modalCarritoInstance = bootstrap.Modal.getInstance(modalCarritoEl);
  if (modalCarritoInstance) {
    modalCarritoInstance.hide();
  }

  if (carrito.length === 0) {
    abrirModal(
      "Carrito vacío",
      "<p>No tenés productos en el carrito.</p>",
      [{ texto: "Cerrar", class: "btn btn-secondary", onClick: () => modalMensajeCont.hide() }]
    );
    return;
  }

  abrirModal(
    "¡Gracias por tu compra!",
    "<p>En breve nos pondremos en contacto.</p>",
    [
      {
        texto: "Cerrar",
        class: "btn btn-success",
        onClick: () => {
          carrito = [];
          localStorage.removeItem("carrito");
          renderCarrito();
          actualizarContadorCarrito();
          modalMensajeCont.hide();
        }
      }
    ]
  );
  actualizarContadorCarrito();
}

function actualizarBtnStock() {
  document.querySelectorAll(".btn-agregar").forEach(btn => {
    const id = parseInt(btn.dataset.id);
    const producto = productos.find(p => p.id === id);

    if (producto.stock <= 0) {
      btn.classList.add("disabled");
      btn.setAttribute("disabled", true);
      btn.textContent = "Sin stock";
    }
  });
}

function abrirModal(titulo, cuerpo, botones) {
  const modalEl = document.getElementById("modalMensaje");
  const tituloEl = document.getElementById("modalMensajeTitulo");
  const cuerpoEl = document.getElementById("modalMensajeBody");
  const footerEl = document.getElementById("modalMensajeFooter");

  tituloEl.textContent = titulo;
  cuerpoEl.innerHTML = cuerpo;
  footerEl.innerHTML = ""; 
  
  botones.forEach(btnInfo => {
    const btn = document.createElement("button");
    btn.textContent = btnInfo.texto;
    btn.className = btnInfo.class;
    btn.onclick = btnInfo.onClick;
    footerEl.appendChild(btn);
  });

  if (!modalMensajeCont) {
    modalMensajeCont = new bootstrap.Modal(modalEl);
  }
  modalMensajeCont.show();
}

function actualizarContadorCarrito() {
  const contador = document.getElementById("contadorCarrito");

  const totalItems = carrito.reduce(
    (acc, prod) => acc + prod.cantidad,
    0
  );

  if (totalItems > 0) {
    contador.textContent = totalItems;
    contador.classList.remove("d-none");
  } else {
    contador.classList.add("d-none");
  }
}

function filterCategory(event, category) {
    document.querySelectorAll(".btn-category").forEach(btn => {
        btn.classList.remove("active");
    });
    event.currentTarget.classList.add("active");

    const items = document.querySelectorAll('.categoria');

    items.forEach(item => {
        if (category === 'categoria' || item.classList.contains(category)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}