// Unit Converter Module - Contains all conversion logic and unit definitions

const UnitConverter = {
    // Unit definitions for each category
    units: {
        length: {
            name: 'Length',
            units: {
                meter: { name: 'Meter (m)', toBase: 1 },
                kilometer: { name: 'Kilometer (km)', toBase: 1000 },
                centimeter: { name: 'Centimeter (cm)', toBase: 0.01 },
                millimeter: { name: 'Millimeter (mm)', toBase: 0.001 },
                mile: { name: 'Mile (mi)', toBase: 1609.344 },
                yard: { name: 'Yard (yd)', toBase: 0.9144 },
                foot: { name: 'Foot (ft)', toBase: 0.3048 },
                inch: { name: 'Inch (in)', toBase: 0.0254 },
                nauticalMile: { name: 'Nautical Mile', toBase: 1852 }
            }
        },
        weight: {
            name: 'Weight',
            units: {
                kilogram: { name: 'Kilogram (kg)', toBase: 1 },
                gram: { name: 'Gram (g)', toBase: 0.001 },
                milligram: { name: 'Milligram (mg)', toBase: 0.000001 },
                metricTon: { name: 'Metric Ton (t)', toBase: 1000 },
                pound: { name: 'Pound (lb)', toBase: 0.453592 },
                ounce: { name: 'Ounce (oz)', toBase: 0.0283495 },
                ton: { name: 'Ton (US)', toBase: 907.185 },
                stone: { name: 'Stone (st)', toBase: 6.35029 }
            }
        },
        temperature: {
            name: 'Temperature',
            units: {
                celsius: { name: 'Celsius (°C)' },
                fahrenheit: { name: 'Fahrenheit (°F)' },
                kelvin: { name: 'Kelvin (K)' }
            }
        },
        volume: {
            name: 'Volume',
            units: {
                liter: { name: 'Liter (L)', toBase: 1 },
                milliliter: { name: 'Milliliter (mL)', toBase: 0.001 },
                cubicMeter: { name: 'Cubic Meter (m³)', toBase: 1000 },
                cubicCentimeter: { name: 'Cubic Centimeter (cm³)', toBase: 0.001 },
                gallon: { name: 'Gallon (US)', toBase: 3.78541 },
                quart: { name: 'Quart (US)', toBase: 0.946353 },
                pint: { name: 'Pint (US)', toBase: 0.473176 },
                cup: { name: 'Cup (US)', toBase: 0.236588 },
                fluidOunce: { name: 'Fluid Ounce (fl oz)', toBase: 0.0295735 },
                tablespoon: { name: 'Tablespoon (tbsp)', toBase: 0.0147868 },
                teaspoon: { name: 'Teaspoon (tsp)', toBase: 0.00492892 }
            }
        },
        speed: {
            name: 'Speed',
            units: {
                meterPerSecond: { name: 'Meter/Second (m/s)', toBase: 1 },
                kilometerPerHour: { name: 'Kilometer/Hour (km/h)', toBase: 0.277778 },
                milePerHour: { name: 'Mile/Hour (mph)', toBase: 0.44704 },
                footPerSecond: { name: 'Foot/Second (ft/s)', toBase: 0.3048 },
                knot: { name: 'Knot (kn)', toBase: 0.514444 }
            }
        }
    },

    // Convert between units
    convert(value, fromUnit, toUnit, category) {
        if (!value || isNaN(value)) return '';

        // Special handling for temperature
        if (category === 'temperature') {
            return this.convertTemperature(parseFloat(value), fromUnit, toUnit);
        }

        // Standard conversion using base units
        const categoryUnits = this.units[category].units;
        const baseValue = parseFloat(value) * categoryUnits[fromUnit].toBase;
        const result = baseValue / categoryUnits[toUnit].toBase;

        return this.formatResult(result);
    },

    // Temperature conversion (special case)
    convertTemperature(value, fromUnit, toUnit) {
        let celsius;

        // Convert to Celsius first
        switch (fromUnit) {
            case 'celsius':
                celsius = value;
                break;
            case 'fahrenheit':
                celsius = (value - 32) * 5/9;
                break;
            case 'kelvin':
                celsius = value - 273.15;
                break;
        }

        // Convert from Celsius to target unit
        let result;
        switch (toUnit) {
            case 'celsius':
                result = celsius;
                break;
            case 'fahrenheit':
                result = celsius * 9/5 + 32;
                break;
            case 'kelvin':
                result = celsius + 273.15;
                break;
        }

        return this.formatResult(result);
    },

    // Format result with appropriate precision
    formatResult(value) {
        // Handle very small and very large numbers
        if (Math.abs(value) < 0.0001 && value !== 0) {
            return value.toExponential(6);
        }
        if (Math.abs(value) > 1000000) {
            return value.toExponential(6);
        }

        // Round to 6 decimal places and remove trailing zeros
        return parseFloat(value.toFixed(6));
    },

    // Get unit list for a category
    getUnits(category) {
        return this.units[category].units;
    },

    // Get category name
    getCategoryName(category) {
        return this.units[category].name;
    },

    // Formulas reference data
    formulas: {
        length: [
            { name: 'Meters to Kilometers', formula: 'km = m ÷ 1000' },
            { name: 'Miles to Kilometers', formula: 'km = mi × 1.60934' },
            { name: 'Feet to Meters', formula: 'm = ft × 0.3048' },
            { name: 'Inches to Centimeters', formula: 'cm = in × 2.54' }
        ],
        weight: [
            { name: 'Kilograms to Pounds', formula: 'lb = kg × 2.20462' },
            { name: 'Grams to Ounces', formula: 'oz = g × 0.035274' },
            { name: 'Metric Tons to Tons', formula: 'ton = t × 1.10231' },
            { name: 'Pounds to Kilograms', formula: 'kg = lb ÷ 2.20462' }
        ],
        temperature: [
            { name: 'Celsius to Fahrenheit', formula: '°F = (°C × 9/5) + 32' },
            { name: 'Fahrenheit to Celsius', formula: '°C = (°F - 32) × 5/9' },
            { name: 'Celsius to Kelvin', formula: 'K = °C + 273.15' },
            { name: 'Kelvin to Celsius', formula: '°C = K - 273.15' }
        ],
        volume: [
            { name: 'Liters to Gallons', formula: 'gal = L × 0.264172' },
            { name: 'Milliliters to Fluid Ounces', formula: 'fl oz = mL × 0.033814' },
            { name: 'Cubic Meters to Liters', formula: 'L = m³ × 1000' },
            { name: 'Cups to Milliliters', formula: 'mL = cup × 236.588' }
        ],
        speed: [
            { name: 'Km/h to m/s', formula: 'm/s = km/h × 0.277778' },
            { name: 'mph to km/h', formula: 'km/h = mph × 1.60934' },
            { name: 'Knots to mph', formula: 'mph = kn × 1.15078' },
            { name: 'm/s to km/h', formula: 'km/h = m/s × 3.6' }
        ]
    },

    // Get formulas for a category
    getFormulas(category) {
        return this.formulas[category] || [];
    }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UnitConverter;
}
