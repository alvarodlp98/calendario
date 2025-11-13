<?php

use Illuminate\Support\Facades\Route;



Route::view('/calendar', 'calendar.index')->name('calendar.index');

use App\Http\Controllers\EventController;

Route::get('/events',        [EventController::class, 'index']);
Route::post('/events',       [EventController::class, 'store']);
Route::put('/events/{event}',[EventController::class, 'update']);
Route::delete('/events/{event}', [EventController::class, 'destroy']);



Route::get('/ping', fn() => 'pong');  // prueba simple
Route::view('/calendar', 'calendar.index'); // tu calendario
Route::get('/', fn() => redirect('/calendar')); // home -> calendario



