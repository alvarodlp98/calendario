import { Calendar } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";

document.addEventListener("DOMContentLoaded", () => {
    const el = document.getElementById("calendar");
    if (!el) return;

    const csrfToken = document
        .querySelector('meta[name="csrf-token"]')
        .getAttribute("content");

    const calendar = new Calendar(el, {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin],
        initialView: "dayGridMonth",
        locale: "es",
        height: "100%",
        expandRows: true,

        headerToolbar: {
            left: "prev,next today",
            center: "title",
            right: "", // sin botones month/week/day/list
        },

        // cargar eventos desde Laravel
        events: (info, success, failure) => {
            const url = `/events?start=${encodeURIComponent(
                info.startStr
            )}&end=${encodeURIComponent(info.endStr)}`;

            fetch(url)
                .then((r) => r.json())
                .then((data) => success(data))
                .catch((err) => failure(err));
        },

        selectable: true,
        selectMirror: true,

        // cuando seleccionás un día o rango de días
        select: async (selectionInfo) => {
            const title = prompt("Descripción de la actividad:");
            if (!title) {
                calendar.unselect();
                return;
            }

            const payload = {
                title,
                start: selectionInfo.startStr, // ej: "2025-12-02"
                end: selectionInfo.endStr, // para rango, o null
                all_day: selectionInfo.allDay,
            };

            const res = await fetch("/events", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": csrfToken,
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                alert("Hubo un error guardando la actividad");
            }

            calendar.unselect();
            calendar.refetchEvents();
        },

        // 💡 contenido personalizado del evento: título + botón X
        eventContent: (arg) => {
            const container = document.createElement("div");
            container.style.display = "flex";
            container.style.alignItems = "center";
            container.style.justifyContent = "space-between";
            container.style.width = "100%";

            const titleEl = document.createElement("span");
            titleEl.textContent = arg.event.title;

            const closeBtn = document.createElement("button");
            closeBtn.textContent = "×";
            closeBtn.style.border = "none";
            closeBtn.style.background = "transparent";
            closeBtn.style.color = "red";
            closeBtn.style.fontWeight = "bold";
            closeBtn.style.cursor = "pointer";
            closeBtn.style.marginLeft = "4px";

            // click en la X -> borrar
            closeBtn.addEventListener("click", async (e) => {
                e.stopPropagation(); // no disparar eventClick del evento

                if (!confirm(`¿Eliminar la actividad "${arg.event.title}"?`)) {
                    return;
                }

                const res = await fetch(`/events/${arg.event.id}`, {
                    method: "DELETE",
                    headers: {
                        "X-CSRF-TOKEN": csrfToken,
                    },
                });

                if (res.ok) {
                    arg.event.remove();
                } else {
                    alert("No se pudo eliminar la actividad");
                }
            });

            container.appendChild(titleEl);
            container.appendChild(closeBtn);

            return { domNodes: [container] };
        },

        // ya NO borramos al hacer click en toda la tarjeta
        eventClick: (clickInfo) => {
            // acá podrías más adelante abrir un modal para editar, etc.
            // por ahora lo dejamos vacío para que sólo la X borre
        },

        // mover eventos con drag & drop
        editable: false,
        eventDrop: false,
        eventResize: false,
    });

    calendar.render();
});

// función auxiliar para actualizar fecha/hora al mover o redimensionar
async function updateEvent(info, csrfToken) {
    const payload = {
        // usamos las cadenas que ya maneja FullCalendar
        start: info.event.startStr,
        end: info.event.endStr,
        all_day: info.event.allDay,
    };

    const res = await fetch(`/events/${info.event.id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": csrfToken,
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        alert("No se pudo actualizar el evento");
        info.revert();
    }
}
