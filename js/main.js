/* global d3 */
"use strict";
const id =
  window.location.search.substring(1).replace(/[/:]/g, "") || "Aretha Franklin";
d3.json("data/" + id + ".json")
  .then(function (links) {
    const wrap = function (text, width, options) {
      options = options || {};
      options.x = options.x || 0;
      options.mody = options.mody || false; // whether or not to scoot text up (modify the y) with each line wrapped
      text.each(function () {
        const text = d3.select(this);
        const words = text.text().split(/\s+/).reverse();
        let word;
        let line = [];
        let y = text.attr("y");
        let tspan = text.text(null).append("tspan").attr("x", options.x);

        while (words.length) {
          word = words.pop();
          line.push(word);
          tspan.text(line.join(" "));
          if (tspan.node().getComputedTextLength() > width && line.length > 1) {
            if (options.mody) {
              y = y - 10;
            }
            text.attr("y", y);
            line.pop();
            tspan.text(line.join(" "));
            line = [word];
            tspan = text
              .append("tspan")
              .attr("x", options.x)
              .attr("dy", 18)
              .text(word);
          }
        }
      });
    };

    const transform = function (d) {
      return "translate(" + d.x + "," + d.y + ")";
    };

    const textTransform = function (d) {
      const y = d.y + 8;
      return "translate(" + d.x + "," + y + ")";
    };

    const tick = function () {
      nodes.attr("transform", transform);
      text.attr("transform", textTransform);
      if (autoFit) fitGraph();
    };

    const vertices = [
      {
        name: links.source,
        disambiguation: links.sourceDisambiguation,
        trackCount: links.trackCount,
        targetId: id,
      },
    ].concat(links.targets);
    vertices.forEach(function (link, index) {
      link.source = vertices[0];
      link.target = vertices[index];
    });

    const linkCount = links.targets.length;

    let width = window.innerWidth || 960;
    let height = window.innerHeight || 500;
    const nodeRadius = 64;
    let autoFit = true;

    const forceLink = d3.forceLink(vertices);
    forceLink.distance(linkCount < 128 ? 128 : linkCount);
    const simulation = d3
      .forceSimulation()
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force(
        "charge",
        d3
          .forceManyBody()
          .strength(linkCount < 256 ? 256 * -16 : linkCount * -16),
      )
      .force("collision", d3.forceCollide(nodeRadius + 8).iterations(2))
      .force("link", forceLink)
      .nodes(vertices)
      .on("tick", tick);

    const viewport = d3
      .select(".visualization")
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .style("display", "block")
      .style("background", "#ddd");
    const svg = viewport.append("g");
    const zoom = d3
      .zoom()
      .scaleExtent([0.001, 16])
      .on("start", function (event) {
        // Keep the user's chosen view once they start navigating.
        if (event.sourceEvent) autoFit = false;
      })
      .on("zoom", function (event) {
        svg.attr("transform", event.transform);
      });
    viewport.call(zoom);

    const fitGraph = function () {
      const padding = 24;
      const left = d3.min(vertices, (d) => d.x) - nodeRadius;
      const right = d3.max(vertices, (d) => d.x) + nodeRadius;
      const top = d3.min(vertices, (d) => d.y) - nodeRadius;
      const bottom = d3.max(vertices, (d) => d.y) + nodeRadius;
      const scale = Math.min(
        1,
        Math.max(1, width - padding * 2) / (right - left),
        Math.max(1, height - padding * 2) / (bottom - top),
      );
      // Allow zooming out beyond the fitted view, even for very large graphs.
      zoom.scaleExtent([scale / 4, 16]);
      viewport.call(
        zoom.transform,
        d3.zoomIdentity
          .translate(width / 2, height / 2)
          .scale(scale)
          .translate(-(left + right) / 2, -(top + bottom) / 2),
      );
    };

    d3.select(".visualization")
      .append("button")
      .attr("class", "fit-graph")
      .text("Fit graph")
      .on("click", function () {
        autoFit = true;
        fitGraph();
      });

    window.addEventListener("resize", function () {
      width = window.innerWidth || 960;
      height = window.innerHeight || 500;
      viewport.attr("width", width).attr("height", height);
      simulation
        .force("center")
        .x(width / 2)
        .y(height / 2);
      autoFit = true;
      fitGraph();
    });

    const showDiscography = function (datum) {
      const isSource = datum === vertices[0];

      d3.select(".visualization").style("display", "none");

      // x for closing
      const container = d3.select(".discography");

      const h1 = container.append("h1");
      if (isSource) {
        h1.text(links.source + " tracks");
      } else {
        h1.append("span").text(links.source + "/" + datum.name + " tracks");
      }

      if (links.sourceDisambiguation) {
        container
          .append("p")
          .attr("class", "disambiguation")
          .text(links.source + ": " + links.sourceDisambiguation);
      }
      if (!isSource && datum.disambiguation) {
        container
          .append("p")
          .attr("class", "disambiguation")
          .text(datum.name + ": " + datum.disambiguation);
      }

      container
        .append("button")
        .attr("class", "control left")
        .text("Go back to " + links.source)
        .on("click", function (event) {
          if (event.defaultPrevented) {
            return;
          }

          d3.select(".visualization").style("display", null);
          d3.select(".discography").html("");
          // Preserve the settled layout and zoom when returning to the graph.
        });

      if (!isSource) {
        container
          .append("button")
          .attr("class", "control right")
          .text("Go ahead to " + datum.name)
          .on("click", function (event) {
            if (event.defaultPrevented) {
              return;
            }

            window.location = "?" + datum.targetId;
          });
      }

      const table = container.append("table");
      table.style("border-collapse", "collapse");
      let row = table.append("tr");
      row.append("th").text("Track").style("border", "1px solid");
      row.append("th").text("Artist").style("border", "1px solid");
      row.append("th").text("Release").style("border", "1px solid");

      let tracks;
      if (isSource) {
        tracks = links.tracks;
      } else {
        tracks = links.tracks.filter(function (elem) {
          return datum.tracks.indexOf(elem._id) !== -1;
        });
      }

      for (let i = 0, l = tracks.length; i < l; i++) {
        row = table.append("tr");
        const track = tracks[i];
        // TODO: append each name etc. separated by semi-colons
        const title = row.append("td");
        if (track.url && /^https?:\/\//i.test(track.url)) {
          title
            .append("a")
            .attr("href", track.url)
            .text('"' + track.names[0] + '"');
        } else {
          title.text('"' + track.names[0] + '"');
        }
        row.append("td").text(track.artists[0].names[0]);
        row
          .append("td")
          .text(track.releases[0].names[0])
          .style("font-style", "italic");
      }

      table
        .selectAll("td")
        .style("border", "1px solid")
        .style("text-align", "left")
        .style("padding", "0.5em");
    };

    const showDetails = function (event, datum) {
      if (event.defaultPrevented) {
        return;
      }

      showDiscography(datum);
    };

    const nodes = svg
      .append("g")
      .selectAll(".node")
      .data(simulation.nodes())
      .enter()
      .append("circle")
      .attr("r", nodeRadius)
      .attr("class", "node")
      .on("click", showDetails);

    nodes.append("title").text(function (d) {
      return d.disambiguation ? d.name + ": " + d.disambiguation : d.name;
    });

    const text = svg
      .append("g")
      .selectAll("text")
      .data(simulation.nodes())
      .enter()
      .append("text")
      .attr("class", "name")
      .attr("text-anchor", "middle")
      .text(function (d) {
        return d.name;
      })
      .call(wrap, 112, { mody: true });

    tick();
    d3.select("#progress").remove();
  })
  .catch(function (error) {
    d3.select(".visualization").remove();
    const body = d3.select("body");
    body.append("p").text("Something went wrong.");
    body.append("p").text("Check your network connection and reload the page.");
    body
      .append("p")
      .text(
        "If the problem persists, you can email rtrott@gmail.com and I'll try to fix it.",
      );
    body
      .append("p")
      .text("If you do that, please include as much detail as you can:");
    const ul = body.append("ul");
    ul.append("li").text("what you did leading up to the problem");
    ul.append("li").text("the current URL of this page");
    ul.append("li").text("anything else you might think would be relevant");
    body.append("p").text("Thanks!");
    console.log(error);
  });
