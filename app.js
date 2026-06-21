//Traer las imágenes y toda la data de cada producto de vinilo//

const contenedor = document.querySelector(".img_musica");
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let listaVinilos = [];

fetch("data/vinilos.json")
.then(response => response.json())
.then(vinilos => {
    listaVinilos = vinilos;
    mostrarVinilos(listaVinilos);
    activarBuscador();
});

//traer los vinilos en imagenes, nombre, precio...//

function mostrarVinilos(vinilos) {
    contenedor.innerHTML = "";

    vinilos.forEach(vinilo => {
        contenedor.innerHTML += `
            <div class="item">
                <img src="${vinilo.imagen}">
                <p>${vinilo.titulo} - ${vinilo.artista}</p>
                <p class="item_precio">$${vinilo.precio}</p>
                <button class="boton_agregar" data-id="${vinilo.id}">Agregar</button>
            </div>
        `;
    });

    activarBotones(vinilos);
}

//Buscador de discos y filtros//

function activarBuscador() {
    const input = document.getElementById("search");

    input.addEventListener("input", () => {
        const texto = input.value.toLowerCase();
        const filtrados = listaVinilos.filter(v =>
            v.titulo.toLowerCase().includes(texto) ||
            v.artista.toLowerCase().includes(texto)
        );

        mostrarVinilos(filtrados);
    });
}

function activarBotones(vinilos) {
const botones = document.querySelectorAll(".boton_agregar");
botones.forEach(boton => {
    boton.addEventListener("click", () => {
    const id = parseInt(boton.dataset.id);
    const vinilo = vinilos.find(v => v.id === id);

    agregarAlCarrito(vinilo);
    });
});
}

function agregarAlCarrito(vinilo) {
    const existe = carrito.find(item => item.id === vinilo.id);

    if (existe) {
        existe.cantidad++;
    } else {
        carrito.push({
        id: vinilo.id,
        titulo: vinilo.titulo,
        precio: vinilo.precio,
        cantidad: 1
    });
}

localStorage.setItem("carrito", JSON.stringify(carrito));
renderCarrito();

//mensajito para que quede mas cool cuando se agrega al carrito.

Toastify({
        text: `${vinilo.titulo} agregado al carrito`,
        duration: 2000,
        gravity: "bottom",
        position: "right",
        style: {
            background: "#ffe8aeff",
            color: "#111",
            fontWeight: "bold"
        }
    }).showToast();
}

//Esto para abrir y cerrar el carrito

const btnCarrito = document.getElementById("abrirCarrito");
const panelCarrito = document.getElementById("carrito");
btnCarrito.addEventListener("click", () => {
panelCarrito.classList.toggle("oculto");
});

//ACTUALIZACIÓN DE PRODUCTOS EN EL CARRITO.

const listaCarrito = document.getElementById("listaCarrito");
const totalHTML = document.getElementById("total");

function renderCarrito() {
    listaCarrito.innerHTML = "";
    let total = 0;

    carrito.forEach(item => {
        total += item.precio * item.cantidad;

    listaCarrito.innerHTML += `
        <div class="itemCarrito">
        <span>${item.titulo} x${item.cantidad}</span>
        <span>$${item.precio * item.cantidad}</span>
        <button class="btnQuitar" data-id="${item.id}">−</button>
        </div>
    `;
});

totalHTML.textContent = `Total: $${total}`;

activarBotonesQuitar();
}

function activarBotonesQuitar() {
    const botones = document.querySelectorAll(".btnQuitar");

    botones.forEach(boton => {
        boton.addEventListener("click", () => {
            const id = parseInt(boton.dataset.id);
            quitarDelCarrito(id);
        });
    });
}

function quitarDelCarrito(id) {
    const item = carrito.find(p => p.id === id);

    if (item.cantidad > 1) {
        item.cantidad--;
    } else {
        carrito = carrito.filter(p => p.id !== id);
    }

    localStorage.setItem("carrito", JSON.stringify(carrito));
    renderCarrito();
}

//Librerias y cositas
const btnFinalizar = document.getElementById("finalizar");

btnFinalizar.addEventListener("click", () => {
if (carrito.length === 0) {
    Swal.fire("Tu carrito está vacío");
    return;
}

let total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

Swal.fire({
    title: "Confirmar compra",
    text: `Total a pagar: $${total}`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Comprar",
    cancelButtonText: "Cancelar"
}).then(result => {
    if (result.isConfirmed) {
        Swal.fire("¡La compra ha sido realizada!", "Gracias por tu compra", "success");
        carrito = [];
        localStorage.removeItem("carrito");
        renderCarrito();
    }
});
});