const DATA_URL =
  "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json";

const margin = {
  top: 20,
  right: 30,
  bottom: 70,
  left: 75
};

const width = 1050 - margin.left - margin.right;
const height = 500 - margin.top - margin.bottom;

const tooltip = d3.select("#tooltip");


// Load the GDP data
d3.json(DATA_URL)
  .then(function (data) {

    const dataset = data.data;

    // Convert date strings into JavaScript Date objects
    const parseDate = d3.isoParse;


    // -----------------------------
    // X SCALE
    // -----------------------------

    const xScale = d3.scaleTime()
      .domain([
        parseDate(dataset[0][0]),
        parseDate(dataset[dataset.length - 1][0])
      ])
      .range([0, width]);


    // -----------------------------
    // Y SCALE
    // -----------------------------

    const yScale = d3.scaleLinear()
      .domain([
        0,
        d3.max(dataset, function (d) {
          return d[1];
        })
      ])
      .nice()
      .range([height, 0]);


    // -----------------------------
    // SVG
    // -----------------------------

    const svg = d3.select("#chart")
      .append("svg")
      .attr(
        "width",
        width + margin.left + margin.right
      )
      .attr(
        "height",
        height + margin.top + margin.bottom
      );


    // Chart group

    const chart = svg.append("g")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top})`
      );


    // -----------------------------
    // X AXIS
    // -----------------------------

    const xAxis = d3.axisBottom(xScale)
      .ticks(d3.timeYear.every(5))
      .tickFormat(d3.timeFormat("%Y"));


    chart.append("g")
      .attr("id", "x-axis")
      .attr("class", "axis")
      .attr(
        "transform",
        `translate(0, ${height})`
      )
      .call(xAxis);


    // -----------------------------
    // Y AXIS
    // -----------------------------

    const yAxis = d3.axisLeft(yScale)
      .ticks(10);


    chart.append("g")
      .attr("id", "y-axis")
      .attr("class", "axis")
      .call(yAxis);


    // -----------------------------
    // BARS
    // -----------------------------

    const barWidth = width / dataset.length;


    chart.selectAll(".bar")
      .data(dataset)
      .enter()
      .append("rect")

      // Required FCC class
      .attr("class", "bar")

      // X position based on date
      .attr("x", function (d) {
        return xScale(parseDate(d[0]));
      })

      // Y position based on GDP
      .attr("y", function (d) {
        return yScale(d[1]);
      })

      // Width of each bar
      .attr("width", barWidth)

      // Height based on GDP
      .attr("height", function (d) {
        return height - yScale(d[1]);
      })

      // Required FCC data attributes
      .attr("data-date", function (d) {
        return d[0];
      })

      .attr("data-gdp", function (d) {
        return d[1];
      })


      // -----------------------------
      // MOUSE OVER
      // -----------------------------

      .on("mouseover", function (event, d) {

        tooltip
          .style("visibility", "visible")

          // Required FCC tooltip attribute
          .attr("data-date", d[0])

          .html(`
            <strong>${d[0]}</strong><br>
            GDP: $${d[1]} billion
          `)

          .style(
            "left",
            `${event.pageX + 15}px`
          )

          .style(
            "top",
            `${event.pageY - 40}px`
          );


        d3.select(this)
          .style("fill", "#f59e0b");
      })


      // -----------------------------
      // MOUSE MOVE
      // -----------------------------

      .on("mousemove", function (event) {

        tooltip
          .style(
            "left",
            `${event.pageX + 15}px`
          )

          .style(
            "top",
            `${event.pageY - 40}px`
          );
      })


      // -----------------------------
      // MOUSE OUT
      // -----------------------------

      .on("mouseout", function () {

        tooltip
          .style("visibility", "hidden");

        d3.select(this)
          .style("fill", "#38bdf8");
      });

  })

  // -----------------------------
  // ERROR HANDLING
  // -----------------------------

  .catch(function (error) {

    console.error(
      "Could not load GDP data:",
      error
    );

    document.querySelector("#chart").innerHTML =
      "<p style='text-align:center;color:#f87171;'>Unable to load the GDP data.</p>";
  });
