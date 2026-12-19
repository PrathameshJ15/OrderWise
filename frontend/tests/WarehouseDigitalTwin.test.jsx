import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import WarehouseDigitalTwin, { TOUR_STAGES } from '../src/components/3d/WarehouseDigitalTwin';
import { ThemeProvider } from '../src/contexts/ThemeContext';

describe('WarehouseDigitalTwin 3D Visualization Tests', () => {
  const mockProducts = [
    { id: 1, sku: 'PUMP-X100', name: 'Industrial Pump Model X', on_hand_quantity: 150, reserved_quantity: 50 },
    { id: 2, sku: 'VALVE-B200', name: 'Safety Valve Type B', on_hand_quantity: 80, reserved_quantity: 20 },
    { id: 3, sku: 'GAUGE-P300', name: 'Pressure Gauge Pro', on_hand_quantity: 40, reserved_quantity: 30 },
    { id: 4, sku: 'CTRL-U400', name: 'Control Panel Unit', on_hand_quantity: 200, reserved_quantity: 40 },
  ];

  const mockActiveResult = {
    simulation: {
      id: 99,
      scenario_type: 'inventory_increase',
      name: 'Inventory Surge Test',
    },
    diff: {
      summary: {
        total_items_compared: 4,
        total_changed: 1,
        improvements: 1,
        degradations: 0,
      },
      item_diffs: [
        {
          order_id: 101,
          product_id: 3,
          product_name: 'Pressure Gauge Pro',
          sku: 'GAUGE-P300',
          requested_quantity: 25,
          previous_allocated: 0,
          current_allocated: 25,
          delta: 25,
          current_status: 'fulfilled',
        },
      ],
    },
  };

  it('renders WarehouseDigitalTwin header, telemetry badge, and controls', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    expect(screen.getByText(/3D Warehouse Digital Twin/i)).toBeInTheDocument();
    expect(screen.getAllByText(/SIMULATED OUTCOME/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /^Baseline State$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Simulated Outcome$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Tour/i })).toBeInTheDocument();
  });

  it('toggles between Baseline State and Simulated Outcome modes', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    const baselineBtn = screen.getByRole('button', { name: /^Baseline State$/i });
    fireEvent.click(baselineBtn);

    expect(screen.getByText(/LIVE BASELINE/i)).toBeInTheDocument();

    const simBtn = screen.getByRole('button', { name: /^Simulated Outcome$/i });
    fireEvent.click(simBtn);

    expect(screen.getAllByText(/SIMULATED OUTCOME/i).length).toBeGreaterThan(0);
  });

  it('renders camera angle presets (Isometric, Blueprint, Zone C, Docks)', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    expect(screen.getAllByRole('button', { name: /Isometric/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Blueprint/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Zone C \(Scarce\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Docks/i })).toBeInTheDocument();
  });

  it('allows selecting a zone to reveal the floating inventory HUD card', () => {
    const handleSelectZone = vi.fn();
    const handleSelectProduct = vi.fn();

    render(
      <ThemeProvider>
        <WarehouseDigitalTwin
          products={mockProducts}
          activeResult={mockActiveResult}
          onSelectZone={handleSelectZone}
          onSelectProduct={handleSelectProduct}
        />
      </ThemeProvider>
    );

    // Click Zone C button
    const zoneCButtons = screen.getAllByRole('button', { name: /ZONE C/i });
    expect(zoneCButtons.length).toBeGreaterThan(0);
    fireEvent.click(zoneCButtons[0]);

    expect(handleSelectZone).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'zone-c',
        code: 'ZONE C',
      })
    );

    // Verify HUD inspection card appears with inventory details
    expect(screen.getAllByText(/Pressure Gauges/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Baseline On-Hand/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated Stock/i)).toBeInTheDocument();
  });

  it('toggles simulation play and pause state', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    const pauseBtn = screen.getByTitle(/Pause simulation animations/i);
    expect(pauseBtn).toBeInTheDocument();

    fireEvent.click(pauseBtn);
    expect(screen.getByTitle(/Play simulation animations/i)).toBeInTheDocument();
  });

  it('displays the industrial allocation color legend', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    expect(screen.getByText(/Fully Allocated/i)).toBeInTheDocument();
    expect(screen.getByText(/Partially Allocated/i)).toBeInTheDocument();
    expect(screen.getByText(/Shortage \/ Deferred/i)).toBeInTheDocument();
    expect(screen.getByText(/Available Free Stock/i)).toBeInTheDocument();
  });

  // ==========================================================================
  // PHASE 27: GUIDED CINEMATIC 3D WAREHOUSE FLYTHROUGH TEST SUITE
  // ==========================================================================
  it('validates TOUR_STAGES defines all 7 sequential cinematic stages', () => {
    expect(TOUR_STAGES).toHaveLength(7);
    expect(TOUR_STAGES[0].title).toBe('Full Warehouse Overview');
    expect(TOUR_STAGES[1].title).toBe('Warehouse Entrance');
    expect(TOUR_STAGES[2].title).toBe('Enter Warehouse');
    expect(TOUR_STAGES[3].title).toBe('Aisle Exploration');
    expect(TOUR_STAGES[4].title).toBe('Storage Zone');
    expect(TOUR_STAGES[5].title).toBe('Rack Inspection');
    expect(TOUR_STAGES[6].title).toBe('Product-Level Inspection');
  });

  it('starts guided flythrough and steps through stages via Next and Previous', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    // Click "Start Tour" in top toolbar
    const startBtn = screen.getByRole('button', { name: /Start Tour/i });
    fireEvent.click(startBtn);

    // Tour is now active - verify Stage 1 header & HUD
    expect(screen.getAllByText(/Stage 1 of 7/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Full Warehouse Overview/i).length).toBeGreaterThan(0);

    // Click "Next" to advance to Stage 2: Warehouse Entrance
    const nextBtn = screen.getByRole('button', { name: /^Next$/i });
    fireEvent.click(nextBtn);
    expect(screen.getAllByText(/Stage 2 of 7/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Warehouse Entrance/i).length).toBeGreaterThan(0);

    // Click "Next" to advance to Stage 3: Enter Warehouse
    fireEvent.click(nextBtn);
    expect(screen.getAllByText(/Stage 3 of 7/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Enter Warehouse/i).length).toBeGreaterThan(0);

    // Click "Previous" to return back to Stage 2
    const prevBtn = screen.getByRole('button', { name: /Previous/i });
    fireEvent.click(prevBtn);
    expect(screen.getAllByText(/Stage 2 of 7/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Warehouse Entrance/i).length).toBeGreaterThan(0);
  });

  it('allows jumping directly to any stage via stepped progress buttons', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Start Tour/i }));

    // Jump directly to Stage 4: Aisle Exploration
    const stage4Btn = screen.getByRole('button', { name: /Jump to Stage 4: Aisle Exploration/i });
    fireEvent.click(stage4Btn);

    expect(screen.getAllByText(/Stage 4 of 7/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Aisle Exploration/i).length).toBeGreaterThan(0);
  });

  it('triggers product inspection at Stage 7 with live SKU telemetry', () => {
    const handleSelectZone = vi.fn();
    const handleSelectProduct = vi.fn();

    render(
      <ThemeProvider>
        <WarehouseDigitalTwin
          products={mockProducts}
          activeResult={mockActiveResult}
          onSelectZone={handleSelectZone}
          onSelectProduct={handleSelectProduct}
        />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Start Tour/i }));

    // Jump directly to Stage 7: Product-Level Inspection
    const stage7Btn = screen.getByRole('button', { name: /Jump to Stage 7: Product-Level Inspection/i });
    fireEvent.click(stage7Btn);

    expect(screen.getAllByText(/Stage 7 of 7/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Product-Level Inspection/i).length).toBeGreaterThan(0);

    // Verify product inspection HUD opened with real SKU data
    expect(handleSelectZone).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'zone-c',
        code: 'ZONE C',
      })
    );
    expect(handleSelectProduct).toHaveBeenCalledWith(
      expect.objectContaining({
        product_id: 3,
        sku: 'GAUGE-P300',
      })
    );

    // Verify Return to Overview action in the inspection HUD
    const returnBtn = screen.getByRole('button', { name: /Return to Overview/i });
    expect(returnBtn).toBeInTheDocument();
    fireEvent.click(returnBtn);

    expect(screen.getAllByText(/Stage 1 of 7/i).length).toBeGreaterThan(0);
  });

  it('exits guided tour and restores manual view mode', () => {
    render(
      <ThemeProvider>
        <WarehouseDigitalTwin products={mockProducts} activeResult={mockActiveResult} />
      </ThemeProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Start Tour/i }));
    expect(screen.getAllByText(/Stage 1 of 7/i).length).toBeGreaterThan(0);

    // Click "Exit Tour"
    const exitBtns = screen.getAllByRole('button', { name: /Exit Tour/i });
    fireEvent.click(exitBtns[0]);

    // Tour HUD is closed and "Start Tour" is visible again
    expect(screen.queryByText(/Stage 1 of 7/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Tour/i })).toBeInTheDocument();
  });
});
