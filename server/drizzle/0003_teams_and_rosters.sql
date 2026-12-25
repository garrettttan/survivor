CREATE TABLE "rosters" (
	"season_number" integer NOT NULL,
	"team_id" integer NOT NULL,
	"castaway_id" integer NOT NULL,
	CONSTRAINT "rosters_team_id_castaway_id_pk" PRIMARY KEY("team_id","castaway_id")
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "teams_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"season_number" integer NOT NULL,
	"name" text NOT NULL,
	"winner_pick_id" integer,
	CONSTRAINT "teams_season_number_name_unique" UNIQUE("season_number","name"),
	CONSTRAINT "teams_season_number_id_unique" UNIQUE("season_number","id")
);
--> statement-breakpoint
ALTER TABLE "rosters" ADD CONSTRAINT "rosters_season_number_seasons_number_fk" FOREIGN KEY ("season_number") REFERENCES "public"."seasons"("number") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rosters" ADD CONSTRAINT "rosters_season_number_team_id_teams_season_number_id_fk" FOREIGN KEY ("season_number","team_id") REFERENCES "public"."teams"("season_number","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rosters" ADD CONSTRAINT "rosters_season_number_castaway_id_castaways_season_number_id_fk" FOREIGN KEY ("season_number","castaway_id") REFERENCES "public"."castaways"("season_number","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_season_number_seasons_number_fk" FOREIGN KEY ("season_number") REFERENCES "public"."seasons"("number") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teams" ADD CONSTRAINT "teams_winner_pick_fk" FOREIGN KEY ("season_number","winner_pick_id") REFERENCES "public"."castaways"("season_number","id") ON DELETE no action ON UPDATE no action;