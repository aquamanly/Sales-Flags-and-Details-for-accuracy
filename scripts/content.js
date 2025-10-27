function createCustomerFlagsRow() {
  const tables = document.querySelectorAll("table");

  if (tables.length < 2) {
      console.log("DEBUG: Less than 2 tables found. Check the HTML.");
      return;
  }

  let creditCardStatus = "Call to approve without credit card";
  let isPrepay = "Prepay";
  let secondTable = tables[1]; // Now using the SECOND table

  console.log("DEBUG: Using the second table for data extraction.");

  let driplineValue = "N/A";
  let dogValue = "N/A";
  let lockedGateValue = "N/A";

  const rows = secondTable.querySelectorAll("tr");

  for (const row of rows) {
      const th = row.querySelector("th");
      const td = row.querySelector("td");

      if (th && td) {
          const label = th.textContent.trim();
          const value = td.textContent.trim();

          console.log(`DEBUG: Found label "${label}" with value "${value}"`);

          if (label === "Credit Card Number" && value) {
              creditCardStatus = "Card is present";
          }

          if (label === "What type of payment option would you prefer?" && value.includes("Easy Pay")) {
              isPrepay = "Not a prepay";
          }

          if (label === "Does your property have a Drip Line sprinkler system anywhere other than the parkway?") {
              driplineValue = value;
          }
          if (label === "Do you have a pet with access to the back yard?") {
              dogValue = value;
          }
          if (label === "Do you typically keep your back gate locked or unlocked?") {
              lockedGateValue = value;
          }
      }
  }

  let summaryText = `Dripline: ${driplineValue}, Dog: ${dogValue}, Locked Gate: ${lockedGateValue}. ${creditCardStatus}. ${isPrepay}.`;

  // Create the new row to insert at the top
  const summaryRow = document.createElement("tr");
  const summaryCell = document.createElement("td");
  summaryCell.setAttribute("colspan", "2");
  summaryCell.textContent = summaryText;
  summaryCell.style.border = "1px solid black";
  summaryCell.style.padding = "5px";
  summaryCell.style.fontWeight = "bold";
  summaryCell.style.backgroundColor = "#f0f0f0";

  summaryRow.appendChild(summaryCell);

  const thead = secondTable.querySelector("thead");
  if (thead) {
      thead.insertAdjacentElement("afterend", summaryRow);
  } else {
      secondTable.prepend(summaryRow);
  }
}

createCustomerFlagsRow();
/*

const instructions = getSpecialInstructionsData();
if(instructions){
    console.log("Special Instructions Data:", instructions);
} else {
    console.log("No Special Instructions Data found");
}*/

(function() {
    // --- Configuration: Define Highlighting Rules ---
    const highlightGroups = [
        // Individual Item Highlighting (Order can matter if using partialMatch)
        { texts: ["Call ahead"], color: 'yellow', textColor: 'black' },
        { texts: ["Item #132", "Item #133", "Price per Aeration", "Pre-Tax Aeration Total:"], color: 'olive', textColor: 'white' },
        { texts: ["Additional Service"], color: 'orange', textColor: 'black', partialMatch: true }, // partialMatch = true checks if text *includes* the string
        { texts: ["selected programs"], color: 'green', textColor: 'white', partialMatch: true },

        // Range Highlighting (Define start/end text)
        { start: "consultant name", end: "square footage of the yard", color: 'red', textColor: 'white' },
        { start: "Price per Lawn Application", end: "Pre-Tax Lawn Care Total (existing):", color: '#1E90FF', textColor: 'black' },
        { start: "Are we doing an Interior visit?", end: "Select Applicable Discounts:", color: 'magenta ', textColor: 'white' },
        { start: "Which plan?", end: "Pre-Tax Mosquito Total:", color: 'cyan', textColor: 'white' }, // Ends on first match of 'end' text after 'start'
        { start: "Price of Initial Bed Visit", end: "Pre-Tax Bed Weed Control Total", color: 'grey', textColor: 'white' },
        { start: "What Type of Service call do they need?", end: "Picture of problem area:", color: 'pink', textColor: 'black' },
    ];

    // --- Directly Select the Target Table Body ---
    const specificSelector = "#wrapper-right > section > div.export-options > div.setting > table > tbody";
    const tbody = document.querySelector(specificSelector);

    // --- Highlighting Function ---
    function highlightServiceRows(targetTbody) {
        if (!targetTbody) {
            console.error(`Target table body could not be found using the selector: "${specificSelector}". Highlighting aborted.`);
            return;
        }
        console.log('Target tbody found using specific selector, proceeding with highlighting...');

        const rows = targetTbody.querySelectorAll('tr');
        let activeRange = null; // Tracks which range we are currently inside

        rows.forEach(row => {
            const firstCell = row.querySelector('td:first-child, th:first-child');
            if (!firstCell) return; // Skip rows without a first cell (like empty rows)

            const text = firstCell.textContent.trim();
            let colorApplied = false;

            // Reset row style before applying new ones (helps if script is run multiple times)
            row.style.backgroundColor = '';
            row.style.color = '';

            // 1. Check if the current row ENDS the active range
            if (activeRange && text === activeRange.end) {
                row.style.backgroundColor = activeRange.color;
                row.style.color = activeRange.textColor || 'inherit';
                console.log(`Ending range "${activeRange.start}" -> "${activeRange.end}" on text: ${text}`);
                activeRange = null; // End the range
                colorApplied = true;
            }
            // 2. If already inside a range (and not the end row), apply the range color
            else if (activeRange) {
                row.style.backgroundColor = activeRange.color;
                row.style.color = activeRange.textColor || 'inherit';
                colorApplied = true;
            }

            // 3. If no range color applied yet, check for START markers or specific text matches
            if (!colorApplied) {
                for (const group of highlightGroups) {
                    // Check for range start
                    if (group.start && text === group.start) {
                        row.style.backgroundColor = group.color;
                        row.style.setProperty('color', group.textColor || 'inherit', 'important');
                        activeRange = group; // Start the range
                        console.log(`Starting range "${activeRange.start}" -> "${activeRange.end}" on text: ${text}`);
                        colorApplied = true;
                        break;
                    }
                    // Check for specific text matches (exact or partial)
                    else if (group.texts) {
                        const matchFound = group.texts.some(searchText =>
                            group.partialMatch ? text.includes(searchText) : text === searchText
                        );
                        if (matchFound) {
                            row.style.backgroundColor = group.color;
                            row.style.setProperty('color', group.textColor || 'inherit', 'important');
                            console.log(`Matched specific text "${text}" for color ${group.color}`);
                            colorApplied = true;
                            break;
                        }
                    }
                }
            }

            // 4. If no rule matched, ensure default colors (ensures reset if re-running)
             if (!colorApplied) {
                 row.style.backgroundColor = ''; // Reset background
                 row.style.color = ''; // Reset text color
             }
        });
        console.log('Highlighting process completed.');
    }

    // --- Execute the Highlighting ---
    highlightServiceRows(tbody);

})(); // Immediately invoke the function