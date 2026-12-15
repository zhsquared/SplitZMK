function _bottom_case_walls_right_extrude_7_6_outline_fn(){
    return new CSG.Path2D([[279.55,-110.95],[338.45,-110.95]]).appendArc([338.95,-110.45],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([338.95,-32.55]).appendArc([338.45,-32.05],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([320.45,-32.05]).appendArc([319.95,-31.55],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([319.95,-27.8]).appendArc([319.45,-27.3],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([301.45,-27.3]).appendArc([300.95,-26.8],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([300.95,-25.425]).appendArc([300.45,-24.925],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([279.55,-24.925]).appendArc([279.05,-25.425],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([279.05,-26.8]).appendArc([278.55,-27.3],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([260.55,-27.3]).appendArc([260.05,-27.8],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([260.05,-29.175]).appendArc([259.55,-29.675],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([241.55,-29.675]).appendArc([241.05,-30.175],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([241.05,-108.075]).appendArc([241.55,-108.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([262.45,-108.575]).appendArc([262.95,-108.075],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([262.95,-106.7]).appendArc([263.45,-106.2],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([278.55,-106.2]).appendArc([279.05,-106.7],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([279.05,-110.45]).appendArc([279.55,-110.95],{"radius":0.5,"clockwise":false,"large":false}).close().innerToCAG()
.subtract(
    new CSG.Path2D([[280.25,-109.75],[337.75,-109.75]]).appendPoint([337.75,-33.25]).appendPoint([319.25,-33.25]).appendArc([318.75,-32.75],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([318.75,-28.5]).appendPoint([300.25,-28.5]).appendArc([299.75,-28],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([299.75,-26.125]).appendPoint([280.25,-26.125]).appendPoint([280.25,-28]).appendArc([279.75,-28.5],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([261.25,-28.5]).appendPoint([261.25,-30.375]).appendArc([260.75,-30.875],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([242.25,-30.875]).appendPoint([242.25,-107.375]).appendPoint([261.75,-107.375]).appendPoint([261.75,-105.5]).appendArc([262.25,-105],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([279.75,-105]).appendArc([280.25,-105.5],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([280.25,-109.75]).close().innerToCAG()
).extrude({ offset: [0, 0, 7.6] });
}


function _usb_wall_cutout_right_extrude_7_6_outline_fn(){
    return new CSG.Path2D([[302.5,-111.95],[315.5,-111.95]]).appendPoint([315.5,-107.05]).appendPoint([302.5,-107.05]).appendPoint([302.5,-111.95]).close().innerToCAG()
.extrude({ offset: [0, 0, 7.6] });
}


function _power_switch_wall_cutout_right_extrude_7_6_outline_fn(){
    return new CSG.Path2D([[335.05,-92],[339.95,-92]]).appendPoint([339.95,-83]).appendPoint([335.05,-83]).appendPoint([335.05,-92]).close().innerToCAG()
.extrude({ offset: [0, 0, 7.6] });
}


function _bottom_case_outer_outline_right_extrude_1_outline_fn(){
    return new CSG.Path2D([[279.55,-110.95],[338.45,-110.95]]).appendArc([338.95,-110.45],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([338.95,-32.55]).appendArc([338.45,-32.05],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([320.45,-32.05]).appendArc([319.95,-31.55],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([319.95,-27.8]).appendArc([319.45,-27.3],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([301.45,-27.3]).appendArc([300.95,-26.8],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([300.95,-25.425]).appendArc([300.45,-24.925],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([279.55,-24.925]).appendArc([279.05,-25.425],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([279.05,-26.8]).appendArc([278.55,-27.3],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([260.55,-27.3]).appendArc([260.05,-27.8],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([260.05,-29.175]).appendArc([259.55,-29.675],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([241.55,-29.675]).appendArc([241.05,-30.175],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([241.05,-108.075]).appendArc([241.55,-108.575],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([262.45,-108.575]).appendArc([262.95,-108.075],{"radius":0.5,"clockwise":false,"large":false}).appendPoint([262.95,-106.7]).appendArc([263.45,-106.2],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([278.55,-106.2]).appendArc([279.05,-106.7],{"radius":0.5,"clockwise":true,"large":false}).appendPoint([279.05,-110.45]).appendArc([279.55,-110.95],{"radius":0.5,"clockwise":false,"large":false}).close().innerToCAG()
.extrude({ offset: [0, 0, 1] });
}


function _screws_right_extrude_1_outline_fn(){
    return CAG.circle({"center":[261.5,-84.05],"radius":1.1})
.union(
    CAG.circle({"center":[261.532,-48.986],"radius":1.1})
).union(
    CAG.circle({"center":[261.5,-62.25],"radius":1.1})
).union(
    CAG.circle({"center":[318.5,-85],"radius":1.1})
).union(
    CAG.circle({"center":[318.5,-48],"radius":1.1})
).extrude({ offset: [0, 0, 1] });
}


function _reset_hole_right_extrude_1_outline_fn(){
    return CAG.circle({"center":[303.28,-107.55],"radius":1})
.extrude({ offset: [0, 0, 1] });
}


function _battery_ribs_right_extrude_1_outline_fn(){
    return new CSG.Path2D([[268.9,-85.475],[275,-85.475]]).appendPoint([275,-84.675]).appendPoint([269.7,-84.675]).appendPoint([269.7,-34.075]).appendPoint([310.3,-34.075]).appendPoint([310.3,-84.675]).appendPoint([305,-84.675]).appendPoint([305,-85.475]).appendPoint([311.1,-85.475]).appendPoint([311.1,-33.275]).appendPoint([268.9,-33.275]).appendPoint([268.9,-85.475]).close().innerToCAG()
.extrude({ offset: [0, 0, 1] });
}




                function splitzmk_right_tray_case_fn() {
                    

                // creating part 0 of case splitzmk_right_tray
                let splitzmk_right_tray__part_0 = _bottom_case_walls_right_extrude_7_6_outline_fn();

                // make sure that rotations are relative
                let splitzmk_right_tray__part_0_bounds = splitzmk_right_tray__part_0.getBounds();
                let splitzmk_right_tray__part_0_x = splitzmk_right_tray__part_0_bounds[0].x + (splitzmk_right_tray__part_0_bounds[1].x - splitzmk_right_tray__part_0_bounds[0].x) / 2
                let splitzmk_right_tray__part_0_y = splitzmk_right_tray__part_0_bounds[0].y + (splitzmk_right_tray__part_0_bounds[1].y - splitzmk_right_tray__part_0_bounds[0].y) / 2
                splitzmk_right_tray__part_0 = translate([-splitzmk_right_tray__part_0_x, -splitzmk_right_tray__part_0_y, 0], splitzmk_right_tray__part_0);
                splitzmk_right_tray__part_0 = rotate([0,0,0], splitzmk_right_tray__part_0);
                splitzmk_right_tray__part_0 = translate([splitzmk_right_tray__part_0_x, splitzmk_right_tray__part_0_y, 0], splitzmk_right_tray__part_0);

                splitzmk_right_tray__part_0 = translate([-75,0,0], splitzmk_right_tray__part_0);
                let result = splitzmk_right_tray__part_0;
                
            

                // creating part 1 of case splitzmk_right_tray
                let splitzmk_right_tray__part_1 = _usb_wall_cutout_right_extrude_7_6_outline_fn();

                // make sure that rotations are relative
                let splitzmk_right_tray__part_1_bounds = splitzmk_right_tray__part_1.getBounds();
                let splitzmk_right_tray__part_1_x = splitzmk_right_tray__part_1_bounds[0].x + (splitzmk_right_tray__part_1_bounds[1].x - splitzmk_right_tray__part_1_bounds[0].x) / 2
                let splitzmk_right_tray__part_1_y = splitzmk_right_tray__part_1_bounds[0].y + (splitzmk_right_tray__part_1_bounds[1].y - splitzmk_right_tray__part_1_bounds[0].y) / 2
                splitzmk_right_tray__part_1 = translate([-splitzmk_right_tray__part_1_x, -splitzmk_right_tray__part_1_y, 0], splitzmk_right_tray__part_1);
                splitzmk_right_tray__part_1 = rotate([0,0,0], splitzmk_right_tray__part_1);
                splitzmk_right_tray__part_1 = translate([splitzmk_right_tray__part_1_x, splitzmk_right_tray__part_1_y, 0], splitzmk_right_tray__part_1);

                splitzmk_right_tray__part_1 = translate([-75,0,0], splitzmk_right_tray__part_1);
                result = result.subtract(splitzmk_right_tray__part_1);
                
            

                // creating part 2 of case splitzmk_right_tray
                let splitzmk_right_tray__part_2 = _power_switch_wall_cutout_right_extrude_7_6_outline_fn();

                // make sure that rotations are relative
                let splitzmk_right_tray__part_2_bounds = splitzmk_right_tray__part_2.getBounds();
                let splitzmk_right_tray__part_2_x = splitzmk_right_tray__part_2_bounds[0].x + (splitzmk_right_tray__part_2_bounds[1].x - splitzmk_right_tray__part_2_bounds[0].x) / 2
                let splitzmk_right_tray__part_2_y = splitzmk_right_tray__part_2_bounds[0].y + (splitzmk_right_tray__part_2_bounds[1].y - splitzmk_right_tray__part_2_bounds[0].y) / 2
                splitzmk_right_tray__part_2 = translate([-splitzmk_right_tray__part_2_x, -splitzmk_right_tray__part_2_y, 0], splitzmk_right_tray__part_2);
                splitzmk_right_tray__part_2 = rotate([0,0,0], splitzmk_right_tray__part_2);
                splitzmk_right_tray__part_2 = translate([splitzmk_right_tray__part_2_x, splitzmk_right_tray__part_2_y, 0], splitzmk_right_tray__part_2);

                splitzmk_right_tray__part_2 = translate([-75,0,0], splitzmk_right_tray__part_2);
                result = result.subtract(splitzmk_right_tray__part_2);
                
            

                // creating part 3 of case splitzmk_right_tray
                let splitzmk_right_tray__part_3 = _bottom_case_outer_outline_right_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_right_tray__part_3_bounds = splitzmk_right_tray__part_3.getBounds();
                let splitzmk_right_tray__part_3_x = splitzmk_right_tray__part_3_bounds[0].x + (splitzmk_right_tray__part_3_bounds[1].x - splitzmk_right_tray__part_3_bounds[0].x) / 2
                let splitzmk_right_tray__part_3_y = splitzmk_right_tray__part_3_bounds[0].y + (splitzmk_right_tray__part_3_bounds[1].y - splitzmk_right_tray__part_3_bounds[0].y) / 2
                splitzmk_right_tray__part_3 = translate([-splitzmk_right_tray__part_3_x, -splitzmk_right_tray__part_3_y, 0], splitzmk_right_tray__part_3);
                splitzmk_right_tray__part_3 = rotate([0,0,0], splitzmk_right_tray__part_3);
                splitzmk_right_tray__part_3 = translate([splitzmk_right_tray__part_3_x, splitzmk_right_tray__part_3_y, 0], splitzmk_right_tray__part_3);

                splitzmk_right_tray__part_3 = translate([-75,0,0], splitzmk_right_tray__part_3);
                result = result.union(splitzmk_right_tray__part_3);
                
            

                // creating part 4 of case splitzmk_right_tray
                let splitzmk_right_tray__part_4 = _screws_right_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_right_tray__part_4_bounds = splitzmk_right_tray__part_4.getBounds();
                let splitzmk_right_tray__part_4_x = splitzmk_right_tray__part_4_bounds[0].x + (splitzmk_right_tray__part_4_bounds[1].x - splitzmk_right_tray__part_4_bounds[0].x) / 2
                let splitzmk_right_tray__part_4_y = splitzmk_right_tray__part_4_bounds[0].y + (splitzmk_right_tray__part_4_bounds[1].y - splitzmk_right_tray__part_4_bounds[0].y) / 2
                splitzmk_right_tray__part_4 = translate([-splitzmk_right_tray__part_4_x, -splitzmk_right_tray__part_4_y, 0], splitzmk_right_tray__part_4);
                splitzmk_right_tray__part_4 = rotate([0,0,0], splitzmk_right_tray__part_4);
                splitzmk_right_tray__part_4 = translate([splitzmk_right_tray__part_4_x, splitzmk_right_tray__part_4_y, 0], splitzmk_right_tray__part_4);

                splitzmk_right_tray__part_4 = translate([-75,0,0], splitzmk_right_tray__part_4);
                result = result.subtract(splitzmk_right_tray__part_4);
                
            

                // creating part 5 of case splitzmk_right_tray
                let splitzmk_right_tray__part_5 = _reset_hole_right_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_right_tray__part_5_bounds = splitzmk_right_tray__part_5.getBounds();
                let splitzmk_right_tray__part_5_x = splitzmk_right_tray__part_5_bounds[0].x + (splitzmk_right_tray__part_5_bounds[1].x - splitzmk_right_tray__part_5_bounds[0].x) / 2
                let splitzmk_right_tray__part_5_y = splitzmk_right_tray__part_5_bounds[0].y + (splitzmk_right_tray__part_5_bounds[1].y - splitzmk_right_tray__part_5_bounds[0].y) / 2
                splitzmk_right_tray__part_5 = translate([-splitzmk_right_tray__part_5_x, -splitzmk_right_tray__part_5_y, 0], splitzmk_right_tray__part_5);
                splitzmk_right_tray__part_5 = rotate([0,0,0], splitzmk_right_tray__part_5);
                splitzmk_right_tray__part_5 = translate([splitzmk_right_tray__part_5_x, splitzmk_right_tray__part_5_y, 0], splitzmk_right_tray__part_5);

                splitzmk_right_tray__part_5 = translate([-75,0,0], splitzmk_right_tray__part_5);
                result = result.subtract(splitzmk_right_tray__part_5);
                
            

                // creating part 6 of case splitzmk_right_tray
                let splitzmk_right_tray__part_6 = _battery_ribs_right_extrude_1_outline_fn();

                // make sure that rotations are relative
                let splitzmk_right_tray__part_6_bounds = splitzmk_right_tray__part_6.getBounds();
                let splitzmk_right_tray__part_6_x = splitzmk_right_tray__part_6_bounds[0].x + (splitzmk_right_tray__part_6_bounds[1].x - splitzmk_right_tray__part_6_bounds[0].x) / 2
                let splitzmk_right_tray__part_6_y = splitzmk_right_tray__part_6_bounds[0].y + (splitzmk_right_tray__part_6_bounds[1].y - splitzmk_right_tray__part_6_bounds[0].y) / 2
                splitzmk_right_tray__part_6 = translate([-splitzmk_right_tray__part_6_x, -splitzmk_right_tray__part_6_y, 0], splitzmk_right_tray__part_6);
                splitzmk_right_tray__part_6 = rotate([0,0,0], splitzmk_right_tray__part_6);
                splitzmk_right_tray__part_6 = translate([splitzmk_right_tray__part_6_x, splitzmk_right_tray__part_6_y, 0], splitzmk_right_tray__part_6);

                splitzmk_right_tray__part_6 = translate([-75,0,1], splitzmk_right_tray__part_6);
                result = result.union(splitzmk_right_tray__part_6);
                
            
                    return result;
                }
            
            
        
            function main() {
                return splitzmk_right_tray_case_fn();
            }

        