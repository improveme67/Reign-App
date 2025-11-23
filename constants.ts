
import { CleaningTask } from './types';

// Definition structure based on Janitors Workload Calculator User Guide v1.0
export const TASK_DEFINITIONS: Record<string, {
  locations: Record<string, {
    tools: Record<string, {
      variations: string[];
      unit: 'SqFt' | 'Units' | 'Fixtures' | 'Bins' | 'Elevators' | 'Doors' | 'Dispensers';
    }>
  }>
}> = {
  [CleaningTask.DAMP_WET_MOPPING]: {
    locations: {
      'Hard Flooring': {
        tools: {
          'Flat mop': {
            variations: [
              'None',
              'Solution poured on floor, area with or without obstacles',
              'Use bucket, area with obstacles',
              'Use bucket, area without obstacles'
            ],
            unit: 'SqFt'
          },
          'String wet mop': {
            variations: ['None'],
            unit: 'SqFt'
          }
        }
      }
    }
  },
  [CleaningTask.DUSTING_WIPING]: {
    locations: {
      'Cafeteria/Breakroom': {
        tools: { 'Cleaning cloth': { variations: ['None'], unit: 'SqFt' } }
      },
      'Conference Room': {
        tools: { 'Cleaning cloth': { variations: ['None'], unit: 'Units' } }
      },
      'Drinking Fountain': {
        tools: { 'Cleaning cloth': { variations: ['None'], unit: 'Units' } }
      },
      'Furniture': {
        tools: {
          'Cleaning cloth': { 
            variations: ['Wiping at or above waist level', 'Wiping below waist level'], 
            unit: 'Units' 
          },
          'Duster and cleaning cloth': { variations: ['None'], unit: 'Units' }
        }
      },
      'Fixtures': {
        tools: { 'Cleaning cloth': { variations: ['None'], unit: 'Units' } }
      },
      'Kitchen/Coffee Bar': {
        tools: {
          'Cleaning cloth': { 
            variations: ['Clean multiple objects and surfaces', 'Wipes countertops and sinks only'],
            unit: 'Units' // Or SqFt for countertops based on PDF, but Units usually easier for "Kitchens"
          }
        }
      },
      'Reception/Lobby/Elevator Landing': {
        tools: { 'Duster': { variations: ['None'], unit: 'Units' } }
      }
    }
  },
  [CleaningTask.DUST_MOPPING]: {
    locations: {
      'Hard Flooring': {
        tools: {
          'Dust mop': {
            variations: ['Areas with obstacles', 'Areas without obstacles'],
            unit: 'SqFt'
          }
        }
      }
    }
  },
  [CleaningTask.ELEVATOR_CLEANING]: {
    locations: {
      'Elevator': {
        tools: {
          'Cleaning cloth': {
            variations: ['Spot cleaning', 'Wiping below shoulder height'],
            unit: 'Elevators'
          },
          'Tools for wiping and dusting': {
            variations: ['Duster for above shoulder height, cloth for below'],
            unit: 'Elevators'
          },
          'Tools for wiping and vacuuming': {
            variations: ['Performs all cleaning tasks in a car'],
            unit: 'Elevators'
          },
          'Backpack vacuum, corded': {
            variations: ['Only vacuuming inside elevator cars'],
            unit: 'Elevators'
          }
        }
      }
    }
  },
  [CleaningTask.FLOOR_SCRUBBING]: {
    locations: {
      'Hard Flooring': {
        tools: {
          'Walk-behind floor scrubber': { variations: ['None'], unit: 'SqFt' }
        }
      }
    }
  },
  [CleaningTask.GLASS_DOOR_CLEANING]: {
    locations: {
      'Glass door': {
        tools: {
          'Cleaning cloth, with or without spray bottle': {
            variations: ['Spot cleaning', 'Moderate level of cleaning'],
            unit: 'Doors'
          },
          'Cleaning cloth & long-handled wiping tool': {
            variations: ['High level of cleaning'],
            unit: 'Doors'
          }
        }
      }
    }
  },
  [CleaningTask.OFFICE_CUBICLE_CLEANING]: {
    locations: {
      'Office/cubicle': {
        tools: {
          'Duster': { variations: ['None'], unit: 'SqFt' },
          'Tools to wipe, dust & vacuum': { variations: ['None'], unit: 'SqFt' }
        }
      }
    }
  },
  [CleaningTask.RESTOCKING]: {
    locations: {
      'Kitchen/Coffee Bar': {
        tools: {
          'Dispensers': { variations: ['Paper towel dispenser'], unit: 'Dispensers' }
        }
      },
      'Restroom': {
        tools: {
          'Dispensers': {
             variations: ['Paper towel dispenser', 'Toilet paper dispenser', 'Soap dispenser'],
             unit: 'Dispensers'
          }
        }
      }
    }
  },
  [CleaningTask.RESTROOM_LOCKER_CLEANING]: {
    locations: {
      'Locker Room': {
        tools: {
          'Floor scrub mop, manual': { variations: ['Cleaning shower stalls only'], unit: 'Fixtures' },
          'Tools for cleaning surfaces and floors': { variations: ['Performing numerous cleaning tasks'], unit: 'Fixtures' }
        }
      },
      'Restroom': {
        tools: {
          'Tools for cleaning surfaces toilets and floors': {
            variations: [
              'Using straight-handled toilet brush & flat mop',
              'Using straight-handled toilet brush & string mop',
              'Using angled, long handled toilet brush & flat mop',
              'Using straight, long handled toilet brush & flat mop'
            ],
            unit: 'Fixtures'
          },
          'Flat mop': {
            variations: ['Cleaning high areas'],
            unit: 'Fixtures' // Or objects, based on PDF p55 "Restroom (clean high areas) -> Number of objects"
          }
        }
      }
    }
  },
  [CleaningTask.TRASHING]: {
    locations: {
      'Office/Cubicles': {
        tools: {
          'Large trash bin with liner': { 
            variations: ['Empties single bin or contents are light', 'Empties multiple bins or contents are heavy'],
            unit: 'Bins'
          },
          'Small trash bin with liner': { 
             variations: ['Kneels to empty bin', 'Bends over to empty bin'], 
             unit: 'Bins'
          },
          'Large trash bin without liner': { 
             variations: ['Bins are lifted to empty', 'Bins are emptied without being lifted'], 
             unit: 'Bins'
          }
        }
      },
      'Kitchen/Coffee Bar': {
         tools: {
            'Large trash bin with liner': {
                variations: ['Empties single bin or contents are light', 'Empties multiple bins or contents are heavy'],
                unit: 'Bins'
            }
         }
      },
      'Cafeteria/Breakroom': {
          tools: { 'Large trash bin with liner': { variations: ['None'], unit: 'Bins' } }
      },
      'Conference room': {
          tools: { 'Small trash bin with liner': { variations: ['None'], unit: 'Bins' } }
      },
      'Reception/Lobby/Elevator Landing': {
          tools: { 
              'Small trash bin with liner': { variations: ['None'], unit: 'Bins' },
              'Large trash bin with liner': { variations: ['A single bin in multiple areas', 'Multiple bins in a single area'], unit: 'Bins' }
          }
      },
      'Restroom/Locker Room': {
          tools: {
              'Large trash bin with liner': { variations: ['None'], unit: 'Bins' },
              'Small trash bin with liner': { variations: ['None'], unit: 'Bins' }
          }
      },
      'Dumpster on dock': {
          tools: { 'Large trash bin without liner': { variations: ['None'], unit: 'Bins' } }
      }
    }
  },
  [CleaningTask.VACUUMING]: {
    locations: {
      'Carpet': {
        tools: {
          'Upright vacuum': { variations: ['None'], unit: 'SqFt' },
          'Backpack vacuum': { 
              variations: [
                  'None', 
                  'Battery powered; area cleaning',
                  'Battery powered; area cleaning; conventional vacuum head',
                  'Corded; area cleaning',
                  'Corded; spot cleaning'
              ], 
              unit: 'SqFt' 
          }
        }
      },
      'Hard Flooring': {
          tools: {
              'Backpack vacuum': { 
                  variations: ['None', 'Tall handle', 'Tall handle >20 inches'], 
                  unit: 'SqFt' 
              }
          }
      },
      'Office/Cubicles': {
          tools: { 'Backpack vacuum': { variations: ['None'], unit: 'SqFt' } }
      },
      'Stairwells/Stairway Landings': {
          tools: { 
              'Backpack vacuum': { 
                  variations: ['Battery powered; More time spent prep work', 'Battery powered; More time spent vacuuming', 'Corded; no other variations'],
                  unit: 'SqFt' 
              } 
          }
      },
      'Walk-off Mats': {
          tools: {
              'Backpack vacuum': { variations: ['Use power vacuum attachment', 'Use conventional vacuum attachment'], unit: 'SqFt' }
          }
      }
    }
  }
};

// Estimated Production Rates (Quantity per Hour) for Auto-Calculation
// Based on ISSA 612 and general industry standards for calculator functionality
export const PRODUCTION_RATES: Record<string, number> = {
  // Mopping (SqFt)
  'Flat mop': 5000,
  'String wet mop': 3500,
  'Dust mop': 10000,
  'Walk-behind floor scrubber': 15000,
  
  // Vacuuming (SqFt)
  'Upright vacuum': 3500,
  'Backpack vacuum': 7500,
  'Backpack vacuum, corded': 7000,

  // Wiping/Dusting
  'Cleaning cloth': 2000, // SqFt general
  'Duster': 3000, // SqFt
  'Tools to wipe, dust & vacuum': 4000, // SqFt (Team cleaning)

  // Item based (Count/Hr)
  // Adjust these based on realistic "Minutes per item" converted to "Items per hour"
  'Cleaning cloth_Units': 60, // ~1 min per item
  'Duster_Units': 120, // ~30 sec per item
  'Dispenser': 20, // ~3 min to restock
  'Dispensers': 20,
  'Large trash bin with liner': 30, // ~2 min
  'Small trash bin with liner': 45,
  'Large trash bin without liner': 40,
  'Small trash bin': 50,
  
  // Restroom Fixtures
  'Tools for cleaning surfaces toilets and floors': 15, // ~4 min per fixture aggregate
  'Floor scrub mop, manual': 20,
  'Tools for cleaning surfaces and floors': 20,

  // Elevators/Doors
  'Elevator_cleaning': 6, // ~10 mins per elevator
  'Glass_door': 15, // ~4 mins per door
};

export const DEFAULT_PRICING = {
  hourlyRate: 35.00,
  supplyCostPercent: 3,
  overheadPercent: 15,
  profitMarginPercent: 20,
};
