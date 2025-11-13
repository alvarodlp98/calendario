<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class EventController extends Controller
{
    // GET /events?start=...&end=...
    public function index(Request $request)
    {
        $start = Carbon::parse($request->query('start'));
        $end   = Carbon::parse($request->query('end'));

        $events = Event::where(function ($q) use ($start, $end) {
            $q->whereBetween('start', [$start, $end])
              ->orWhereBetween('end', [$start, $end]);
        })->get();

        // Formato que espera FullCalendar
return $events->map(function (Event $event) {
    $isAllDay = $event->all_day;

    return [
        'id'     => $event->id,
        'title'  => $event->title,

        // 👇 para all_day mandamos solo YYYY-MM-DD (sin Z)
        'start'  => $isAllDay
            ? $event->start->toDateString()               // ej: 2025-12-02
            : $event->start->format('Y-m-d\TH:i:s'),      // sin zona

        'end'    => $event->end
            ? (
                $isAllDay
                    ? $event->end->toDateString()
                    : $event->end->format('Y-m-d\TH:i:s')
            )
            : null,

        'allDay' => $isAllDay,
    ];
});

    }

    // POST /events
    public function store(Request $request)
    {
        $data = $request->validate([
            'title'   => 'required|string|max:255',
            'start'   => 'required|date',
            'end'     => 'nullable|date',
            'all_day' => 'boolean',
        ]);

        $event = Event::create($data);

        return response()->json([
            'id'    => $event->id,
            'title' => $event->title,
        ], 201);
    }

    // PUT /events/{event}
    public function update(Request $request, Event $event)
    {
        $data = $request->validate([
            'title'   => 'sometimes|required|string|max:255',
            'start'   => 'sometimes|required|date',
            'end'     => 'nullable|date',
            'all_day' => 'boolean',
        ]);

        $event->update($data);

        return response()->json(['ok' => true]);
    }

    // DELETE /events/{event}
    public function destroy(Event $event)
    {
        $event->delete();

        return response()->json(['ok' => true]);
    }
}
