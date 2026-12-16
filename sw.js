// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v148';
const CACHE_TAG = 'v=148';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"b094c7f16723e92e4f4288079d05008425c038e9e0fd6e1a7c28d47e7da99b11","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"f7d6326f4ce16487a7d1191a89a7c022d6c26143feee8f2fddf8d3e6f42c1e0c","assets/club.css":"241a052be715c6efab10402b3df13138a0f3ff75fa5b04a2a9929ba0903edcab","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/finish.css":"2115ba222d5f0df04bbd2b13107d1018feed6e22d07af0a179506fd4c1ca1222","assets/first-visit.css":"e889b771d0ac34fcb5cd3ededbba6170bc34ff698c9dcf55a6cd466b1e87739d","assets/foyer.css":"7168b5e0199ce452312a17299f0a30525554b753760cf6cccacd6862cc9f6c9d","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/home-spot.css":"d72d14a036752714c0dbd89252267632491fd165b7327e8c78a1a6e2db15bb8e","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"117ae9b5957957ada20f6a9fc185cc3135ef07797f44abfff9372cbae4949ede","assets/match.css":"d440aa76ec5cea6e5db507c3dcfeb75cc990afb0e32a5840bd244f75412b1f55","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"77c59b18b76d6bf70c6e4136b96aa9c39466b0298a2e0b22e196e1e087cb2faa","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"b811bd8c21f6ce4aadecee0cc1a94ddd1a1d61e578458074efbdebcea299c987","assets/nights.css":"d7e5917531589f5dd9a77293e7ca25028088096ea08db84b980d9e966b0056f1","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"9080ca2bc184498dc76a30aef0c12a26969f6f923d563907ce5d33fdf17f5efb","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"5271dfc9fccc8b818e9073fd1461c218f0de0d11be18474b0cf905aef7c5eb07","assets/range.css":"0a3666162a3d08ca4fb62b395c695972c632793a2582ec38a656629b5d339ab5","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"bdaa30454f02930b7f88a02abca6d89f08d322265232fd338bc31a523752a85e","assets/tour.css":"fe6e01444a15792427b835547a20d039dd943bb3ff3cb6ab251a0d0a3e0b8a86","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"1efceecebcfce7ab86d8dd70746b9fb35bab0c3fad8c25230dc5963657db7548","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"95adcd7e4823c78d82c81ac136894ae8a8b968c40b39172073bdb5d7e9a0408e","src/audio/mix.mjs":"4b639a2cf7733507aaabb0eb2edf4ce6590b3a75d0c46b3292de4fa35047164c","src/audio/room.mjs":"493f1877d7c06b554f5f9bb1b21c9c26e899dd223f3e4169c5c8cc3769be304a","src/audio/voices.mjs":"18a199fb50b4528bc6b4ce0f22da3249a8ce78de98ff7c292982de71816860e8","src/bots.mjs":"2b6cc3d56e0a85908fd45381c7b550734f99034cc7b76f6845504d6e62c797da","src/engine.mjs":"890a2d718399a9f7bd1d9ee9a5ea1413491c51282072a005db03eab6faed3a36","src/game/academy.mjs":"ee31bd534dc3bfae66e711ae2d9b4ee226feaed21377c104e424eff068bea5f5","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/calls.mjs":"533c3f88b00faca5f7ab2c0c04cdae7798b492990946e183db4a20ba306c5356","src/game/campaign.mjs":"bc473300d8ea1c2d4f666b8f7cc1ed8cdde25b92808fc20dbc1959f3d08c6901","src/game/chalk-duel.mjs":"20116f9ed860020951909d025b8f7d309ae02b6c2a5a47de280355238d2c600f","src/game/circuit.mjs":"9d9c2b9fed99d4828e70dd48ef5cb7a2a9c2281b3fa902208dd0d71b808c7f13","src/game/comeback.mjs":"e733aa4a0baa3e94f464f218eab326b16c5eed43ab93a66b8b093258c880ea47","src/game/commentary.mjs":"1c78d131502f4908fd40ccac79615b0475e13dfc44f8909deaa33095df1446de","src/game/config.mjs":"93f16a3ad647df4b602e1eca6ec9998fa5a50addf236f5c257627629d7dcae4d","src/game/delivery.mjs":"f7a0d8d7cec99e422b5b801a1144742bd65f29140f50c687a5b0e1b06ce436a6","src/game/draws.mjs":"5d4f7b44a2e72c85d634a2e0698328866bd5455a22a9e516f8c8142672a92944","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"899f7f3a250d74a36fc7d11c35f1cfaceaacc593067df6613d1e1597e36ec23a","src/game/festival.mjs":"2e8a44022bcddaeb88cc19c26c0b8d70286d6e0881c6496bcca30fc8f95f1a65","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film.mjs":"3a46b5b4c4ea75463cba82c02bb459771b85d20c4129bdbd6c0a124d3859de94","src/game/first-visit.mjs":"3a5c1d78f076744360f747c60fb7f242f0039b2bb8bab0152df906d7ea7f0edc","src/game/footwork.mjs":"e575c40e3e43b1b729f28a30a3cf3d2480e3b81e23f56794c763c86d91bc2afa","src/game/form-book.mjs":"b72d202f55f52463220edd0a03fb3bccba9f767ca531025b8b578ae3ede44b97","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"f99fbae1d223961d277f9b85df0d546dcf1fa01723f7c9de19bfc297f707d68a","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"a4350b965fa8951516de4cc3ce5f00eb4b80181cbe8ce67b5bb130d76e451bf3","src/game/last-dart.mjs":"4081786436185fad838992bd1fb0c615368807b33dbf865321847b6e45b8f978","src/game/lessons.mjs":"ef592f18a83715ef070f404fc8f64b59c8c6ce3054aa48cc7a3807d314eb3049","src/game/lie.mjs":"5149c0bf714fe612e6384dfcd36eb4c084f1d0d93e8eb59651e6bdbf20a7c9f1","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"b9e97773c944d10f41d04aa326aaacf9013cbecfba984ef971c85244e77ba578","src/game/markers.mjs":"247c6f8fb7f793a8a7d9a6b4bb0f5ab1f138dc4525e2a6319da417654173e70f","src/game/mastery.mjs":"5bc87d582b09a14ff318868280860c8ea95e728e2b60a42376908aed19cea377","src/game/orders.mjs":"7f02a3f7830ad4f4f3528ac15272f06b90da8603a783effc4b25c4c6e381ce88","src/game/pad-input.mjs":"2f7cb73281dfc4ee6e8e0c436f4beaec34372111a6aafd7298765e473d637ab4","src/game/perfect.mjs":"027204eb2cda389f806dbcf1639c7e4fb6f42b8f4c28101fed918c60573c6d1b","src/game/physical.mjs":"6b0a9f88596145f07fa63ed6d501cee1702dab8f875bcc7202da21f3705f1ed6","src/game/placement.mjs":"96e103b976032a1dff35ce3daa66db404b68707085a301e963a408bec2fdfee3","src/game/play-miss.mjs":"a953af28bdc49b8639cd531edb7753924931b359a2d07e374f9d3eb46b9c93ad","src/game/practice-book.mjs":"c1cbfbd1dca93e522c4494557fbe67dcb9f99c7810d71611ef81024047d62a43","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"69ffd8c6fc7990484552ffdf659cebff0dba2bb517f0509563029cc7ae789186","src/game/programme.mjs":"808ec6fac3b46d1ff19fa97929cff199c0669a1a1b7b876617f724875d8b6a88","src/game/race.mjs":"4dac042365c87ec3e0f7f66a4534b48aaefd04a73292e21dde6f9cfb8c4994b6","src/game/range.mjs":"830209a684ea17537f659b3e851472157601a39712076ed6e8b376c8e7d188c3","src/game/review.mjs":"d23ce777b6b8a9da53a2933e3439a733118764a67d92e06255eb9709882749d0","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"dd95d8d835c872e66c4b0ae74af4c10bd61270689bb1f4097b96c1225cb72452","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"fd29bd021abfe1f349f4bcab434a3cd0b320e0381c3e4ac18a0440a34a142792","src/game/same-double.mjs":"74c031b32a967bb83f9d1815d10fea5b20f5d6cb41b850b30f78b5e1c65febd0","src/game/scorecard.mjs":"0eb98692e92a6b7bc6e5e1fb72d26e42cb8fb41b6416142ffecbe175c22a905c","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"da9baf379ea9c9c968f0cfe24f93a90dbeeb042b828ca9097af53197e2ae790e","src/game/splits.mjs":"c3223e19c8d1905c76bf3bc2598c0d9b0c2c194c60cac2fe095696614577ce23","src/game/tactics.mjs":"dda8096d9fc8d459942839ad748316c1164c1c272e5abc64a00e0019a03b9508","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"52c6e3aab4776744bfbf553ca9a2224f2ae91bf447a4a8bdc78c2fec1a2ee252","src/game/treble-table.mjs":"648910442a1baedaab394688086e50bf44c67755cad7a88ee71a605da12db385","src/game/trophies.mjs":"53c1ad8b97286e095565fd5bb657eff2a186f0dff177e5c7f9a0f81c4ea4f166","src/game/visit-pace.mjs":"ae5754840233794dce9acf3b25cbae6b0f9c73f856397911285a142c00100bcd","src/game/visitors.mjs":"5b707a61b36ffab76b59884f592119b8623fa65dca6d66f83c5bc2074ce15443","src/game/wire-call.mjs":"4ed296fc2e3216720d37544f3eec96b247e12c14213ea698ddd8fd3dd6bc4e4a","src/main.mjs":"d38980a74167fdfeabf289822c279ff6bb9be83d02b978e4a4fec4ffd2f4b837","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"ae42661c14d8b60fd7efefb8cc23c379129fb0580cf86a3d8101dadd90a3f0d2","src/render/backroom.mjs":"d62c4b26a054f0e6b5887b3bd5459e229fc04ba31f6c2350dc0284109163f4cf","src/render/baize.mjs":"e863872f9600055cd8237255468628c79af447acc89127328b0f0322a6e13231","src/render/board-kit.mjs":"09ab9ee0af322bec7d5d233d8e44a7ef46bf17aeb3802d3c51b4d52192c9e9d6","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"6f8f8cbc558fc98cec71bda25604eb66c3f760c56146eee4716c895d2d2495ac","src/render/booth-cast.mjs":"84458c9805b5bdabe2b224abf8251c9a8c76a9352934518ccebfa792b6baf3ec","src/render/booth-fits.mjs":"3765bb22b29124e7123c4ccbae98d70faf190d6aa42649b9f01d4cfec17876bb","src/render/booth-groom.mjs":"65dc21142589fc161aeae8a0395cc7338c598c217da73b8093e038a60781ee75","src/render/booth-set.mjs":"f0ca55648e4d9d35f237c7065e329bc42a4fa15a1dfb07129ce41375e9ccead7","src/render/booth.mjs":"95b201c0215d22e626820039cf375eeafc0283e32170249b40caf269d6d8b6c9","src/render/changeover.mjs":"52e8710df501574fff167633f5ddd84a069d0048dfe6b50642cfade67f737323","src/render/collect.mjs":"1c1185c84f73ad076ed0178200363878bb8e17cd6ac3ca7b0e46e7b568ab4225","src/render/dart-rig.mjs":"b3645ad7efdbbe69c4a44d23e574d4b55bb2125fdfcfd28135d309ce5a1178d3","src/render/decider.mjs":"c547e75999d38d018a2824b189c6fe53f2083127820dd0918e48c1a917c38b2b","src/render/digits.mjs":"94b7abf90cbfae35830cfb64a8a5467a2bf90821850b8a2c7971a01dd4d6c2f8","src/render/drape.mjs":"97ecddb7259d64b2d2656f7a8a36549e4282d35a50a9673eac4a8fc56dc64d1e","src/render/entrances.mjs":"94caef9645221781ce5483505763d92bb82580308c2b72e1031d3c8e11a348e0","src/render/face.mjs":"7a8089d9f31f1e596b4ab519f8190863e1d86b6f2c160e8147035688419a7a62","src/render/fit.mjs":"5cc3b04f08629e386119457fb7a40297abdf82e173852106d0b3aab72ae13507","src/render/flight.mjs":"2a26ab6e8aa397a5be08ede3b37c3d6025704b32ddf0cc0c28bc8f7f00dce4c7","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"26f7558f02e56a5bd8ad40ae896107b06c3fc3cca2f13fdb748c790559bf8d43","src/render/grip.mjs":"93f74610a315ce12d50f76516b0c5dfafbb7152239c307c8e0e9bf7e3bd6b624","src/render/groom.mjs":"bfd26afa44ee02b5d607e6cd684c82db85a76710baca67c2885b9025cffc7e22","src/render/hand.mjs":"12a66b1cdce6ca2d619c6a0bb8ef81c6da648599f9dc4c7d7b8a2dbae7217213","src/render/impact.mjs":"73ced75a9230edc6d5dbdc72127acf83973c1138c2e629b4d4109050457a1579","src/render/jersey.mjs":"73293b0fd30fa3dde8e8965979d83f932806e63605c7055e7b9fcbe860b43016","src/render/keepsakes.mjs":"6ed66ce742c3cb070b11b7dd874899f83d67b34f3ccc0282c0d8c3ca36870219","src/render/kit-light.mjs":"0acd66fb771e6792848a0489396be0a4c359a074c0578bde39426f4d0ab7fb5d","src/render/kit.mjs":"37350cdd4ab838a79e26dcf5fcb42da0af08d6ff8f2f9a7a605447663c6e8e7e","src/render/landing-lens.mjs":"2e7740ac096640a25476399b011e8fdcae601bdf8d7d1fe9bfdb9438689b2e01","src/render/lane-flight.mjs":"973dfee6ffc1d1af58296a137be8f0a758720ad5bc06eddcd3f02422cbf4977d","src/render/lie-camera.mjs":"48bc9866e195407574fb859fcfdfe5c5d0dd3d490d73706b0ced4f02c626cf91","src/render/lighting.mjs":"9679a9e71fe6fb160cd192e7b0c3e6ba6c70e7e207abc92e9267b2cfefd94e8b","src/render/limbs.mjs":"bff835ff3bdc1a7984144d44ab2cb5069c077e51716852b5603c4b5b68dd8ac4","src/render/marker.mjs":"891c29b94bdb53293f2fe8089464de59d01160139fb1e538e68ac588e25b6225","src/render/mini-studio.mjs":"73d807693b5193469ee75378a1af57ea789a325318c5899c37e035b39f68d10a","src/render/mounts.mjs":"f6eb447ab01a948f63410b4ea01df578d20052f054a9a96e2fabc69c5f7abaad","src/render/number-ring.mjs":"c8a7a119de318b4a88f94e6ec3fae0422065b98baf98c7eebd1d09568e4bf230","src/render/paint.mjs":"ad262074befabba03f46cda2d50fbc0c31656e71caf7f016551d9f7e2b8773a1","src/render/pavilion.mjs":"6e1fb5999383568a872b3c9406bdc50d47cec3550caeb1fa1afc0ee379364402","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/players.mjs":"8d321a4c78c8e6c9287592b1ad0aa37826bfa92d7d6a94f577691f39300ed2e7","src/render/posture.mjs":"2b162d31520d7537504aa482b42737cc58b12d5dcdb1742bf02843cfc9313096","src/render/props.mjs":"87a1ac9509dedeae2392814a3d0de2f3d9349bff3a20c7b7305ac55ea3934f0a","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"6c527ddf29a507a45f304158672450e7ef129575b8f6cb2937dc3fa5a1c31979","src/render/respect.mjs":"06d2e3a59b3b77d4fad5d0738a481a03febdfa3e489cca05d715bc3f750f25ce","src/render/result-lens.mjs":"dfd763872486c72ed200b05fe7d22367025c9db170d8fabbf3f0f5daa24ef795","src/render/riff-hair.mjs":"7a3f1703c8bf4ecdaf23077491e917a90c84d72c30a593609a7bce1a819ec4c7","src/render/rival-dart.mjs":"15a7f1a7478dc23c3d856e4cead37eb69e1405fbaf24c464f2016ec4762fc568","src/render/runway.mjs":"cd4e75478ed9a134f5e76f5ff0909ac9a50c9bc203b860244715b1cdd6f4c320","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"d952a4ee796f5ca081ede726da92dbea1b189adff15a6358645b290edfbbf3f0","src/render/souvenirs.mjs":"7949fd955f5cc492f252771809f7a7e54fa5f7cc461c73de13b27e08d9f0b266","src/render/stroke.mjs":"babcf49bf3bbf4c2b5fc55550fd722db6183bd5557fa1f18bf2ef6b4c1915589","src/render/suspension.mjs":"ba4ae23be44f244ec25a179c00bfd6e8e0be5c165c7818ef79a902dc5ff92a04","src/render/tailor.mjs":"317370d90058c7d324e89d8bd4549dedb7304a3b697c67ebabe409614e9978bc","src/render/terrace.mjs":"f7c730f08aac2dde26d68dacdabe4cbc016927c2a2cbad4fe3d9b617882bcdb0","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"78f947ae51f895abc77e573465334b3d5db4c14e7d9a6433ebd93efb6c16b717","src/render/trousers.mjs":"f744bab14134c754699628d1f3311af59a1544e0559538d3967f35b5f8ccf804","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"0001319578a799afb06c6e1731eeaea5a1714f6fa1ba8a381229de4958e2d8d6","src/ui/academy.mjs":"96522a757309fff632ac45feeb71801a9a517a0802ed6fa3a2ab94651e02c77e","src/ui/banter.mjs":"1986bb00f79cf6783544a7824f5ee322a583ddc20a1feee5cf5bdda3c887f9f2","src/ui/bulletin.mjs":"8a0c36534cbab86bb145b72ea8c633ab5b632b64f62e56ea8d5cfbe9161b6b31","src/ui/cabinet.mjs":"254d4a053d2513a29cf9dececfaf890714ee1da3893df65e533377f302ced225","src/ui/call-film.mjs":"b105899a7f8a0412101ce7b84ecc8c285bfea0212da04aba9602c50a81e94b10","src/ui/campaign.mjs":"32a0416264632af45aeaf09605949c4f20410507c03ffd71d328c0a4354a0dd7","src/ui/cast.mjs":"c1eea8ba51068596096d98d83b5c8abff22b34d7d4cf44ef8803ef5cff4d90df","src/ui/chalk-duel.mjs":"3d024a697c23f2d3d02edb44c15fe3f2ab109ef0bf136e07a198a40b828d4f26","src/ui/chalker.mjs":"3e471d492e3d01134b62df93d62988e6af0877a5c7b2fdb15e87fa8ece1c9989","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/club.mjs":"e6e1f36b841cbfaaf138c4f2111b15fde8240e0850335e92a533778f60ae15b3","src/ui/collection.mjs":"91a74c213a2686d52ac460d3289bd09b62c1f3b365a539bd8f9dc660cc921bcc","src/ui/commentary.mjs":"df43bf2c9c691b24f8f88b3e1c02535fa3e6fc70446b82a03b9d232b2274ef7e","src/ui/cover-view.mjs":"032f7a86a3ebf977ff7303254644bbd89aa855e8b920f972d42dd0fe25d3ecb9","src/ui/daily.mjs":"3821c10eb09adfca2a92d0c583228038f32df6c56ba5438cd44346889c936f75","src/ui/diary.mjs":"aa24ada2771d66c7dfa91f4fcb8b44bcf0817da28dc82ae27f1b6225d687323b","src/ui/events.mjs":"735f7435ef097034ab17211c92bed567f8d81a0e36f4a5374c3e789768d88885","src/ui/festival.mjs":"482f8991e20c9e40e2ec95949bfd0f6c64669b848ccee0861daad1ee83debdc8","src/ui/film-study.mjs":"0a2ddbbaac12b399ab810dcb34b36ce8e019d38b1bb5f9a23929768b5d9b227a","src/ui/film.mjs":"73a6e4c0576deea01d769b5b1dd8bc55f9a7b0c1e4fbe25f78837834bbff3048","src/ui/first-visit.mjs":"dea93b8af38a27a8ed167c0d93948e59220eff17b30a4bd0c7c99eb9bcf4d069","src/ui/footing.mjs":"94c37c4c31d5ab2ce70369957d0761cdfb03e5865d4479fabaa044d82b830dd5","src/ui/form-book.mjs":"0d4d19ef3b31eb8f8b475fdbd4470f96387fb62fa54ab2b794a48de5226dce63","src/ui/foyer.mjs":"829077a1e42fd2d07285f17662d10ab13bc7bc8f2afe6818a0ee050605bf4ad0","src/ui/gamepad.mjs":"7e3748711ba201ad42f6c41b4fad6acf602517deb80aa84f10dd6243926c0c76","src/ui/gear.mjs":"0e1c42cc1cb71c143cf17c1194b4490f11db6b6876a08a4209a6b17e21638a09","src/ui/golden44.mjs":"bf39b16f2071e863140491a3b1aa1ebd6cd45eccdf9147a2bd64b0f7e082f296","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/home-spot.mjs":"67dd0e75f9293dbcb9a34824211b3f5b6dc1b95928e0c9d0d4ebf87df90748c0","src/ui/input-desk.mjs":"0c8d8a8c90c7c80145c3b12c8b9d3ab2f06a90e9815e3268938fb0c1d583352e","src/ui/interval.mjs":"eaeb61edee5b92718121c6729a94ab5a547a9e6317fda9cf956555148cfa5629","src/ui/lesson-guide.mjs":"4d56999adfb541daea7cbe2306cdde29b2b13384bfc8c9b5b1a4705b77c10564","src/ui/lie.mjs":"b07f207c6e277cc0e4369777eae1937778c2debf307c4ab55ca0ab881a283aa3","src/ui/locker.mjs":"95e828aae2552fdec621604e26ef95ae61cf86dd06778504b2a2f919efdd2e2c","src/ui/matchroom.mjs":"948b6a883d2b57b23f6e0d46380702e9eaded57eaff52c26d2b67cb25d85ff43","src/ui/optic.mjs":"90bf54e6c71e2702759edbba0e07ede83bb00ea2d67dbd14fdcfcaa91013c5fb","src/ui/pad-nav.mjs":"1cf9d7ebb2d361796f319243e50475d32cbac4f7e9389be4173bdfe241aeb6c4","src/ui/pause.mjs":"f47c6da45c30124a21ef5ae2bc93f9e6fabb2235c109d328571020703e98a3c9","src/ui/perfect.mjs":"f7e4f12950fe052a3b2880f4a422f9682929310e513b57ba0aaf15553c49bc01","src/ui/play-miss.mjs":"8fb01f580a6d6d8c9e0c76b966260208509cfc21b6bdf1fef83f1c9cf40c2b9e","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/pub-modes.mjs":"a7d7edba8a93e31efaca2f728042acba41ac26e8def36478924473b3621e610a","src/ui/range.mjs":"fa383a46e4f61b1e15aa750e48cd5a40e396c23d53bba4dc3a44fc19ca9a6b23","src/ui/real-oche.mjs":"e587ce60571c426db3cf01169a6bbf62ef2ca372b46b0e06445ebb4e6cd103fb","src/ui/rehearsal.mjs":"289d8af721e7f2e25f0e9be4b4e537fa76ec530086da1f57763d4886926f4007","src/ui/review.mjs":"49516c6bba1e55b5123aa09da3436cd83e13c590abf3a35d618795d70dfd4f11","src/ui/roster.mjs":"61aabdabb97622a0802fee9ef1272e235df7f39ad4f0f15c64938cba912fad1f","src/ui/scorecard.mjs":"4ea12455df8ab3c0726fd32bf7d34f12a724d7957e844a99be3c8c95119b3c8b","src/ui/scorer.mjs":"e35384ee777ea99c9de2e5b0684eb8ebdcd86c040ae874b1bfdb4aa7b5370d84","src/ui/season.mjs":"b1eb72f71cfb301d8a6879fc7404dd23dadce1d44b0707cff79b15222ff830a0","src/ui/sight.mjs":"eb1b7963a0d95849d11d9db5972103b3bd20cbeabb586bdb53f28ee710999fae","src/ui/speaker.mjs":"b04a730a68510529696cfa56656593be71f1ba3d6a6e0b1eab92757103340431","src/ui/stage.mjs":"dcb7e108c2929d51245baa11cd9f9b578ba9492eef9020fba4701cf8e00b73d8","src/ui/stance.mjs":"23262745a775eaa4965cd287e24188307d7bbf6722098c3315b598de44b85bae","src/ui/transfer.mjs":"4b35d57dbca04eebf5fb2f901db06e29e9ee52218268aa8d8215c0780d9f812c","src/ui/treble-table.mjs":"f9b3cd13cf375b87438ca2b56b6678fb190dc4cc3a0c50d84875414bd3e4b5f0","src/ui/trev-portrait.mjs":"68ae24f2b279de6af9f6bdc0b047641c71f76fb5b1d9a795cc0f4b38eb61811c","src/ui/trophies.mjs":"9a297b8ca0c2df46f67f79c0b46c7be9a3cbbf6a505a0f0561c3a948a08bb0bb","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"010ff0a1ec2f838bedf8fbe4a41c578fdd4f9e97283ee0055d352d2b35ee02c2","src/ui/visit.mjs":"2ce852a941ee1073aa328d7d0ca94b24932d9c8886366bceb6e212402b3c8029","src/ui/wire-call.mjs":"1faf80b58b9af41ce1e451dcabc45719f3caed1855c42381bd07ddf6d11770b7","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './index.html',
  './oche_light.html',
  `./vendor/three/three.module.min.mjs?${CACHE_TAG}`,
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  `./assets/matchroom.css?${CACHE_TAG}`,
  `./src/game/orders.mjs?${CACHE_TAG}`,
  `./src/ui/matchroom.mjs?${CACHE_TAG}`,
  `./assets/nights.css?${CACHE_TAG}`,
  `./assets/matchroom/booth/pair.webp?${CACHE_TAG}`,
  `./assets/matchroom/booth/gallery.webp?${CACHE_TAG}`,
  `./assets/commentary.css?${CACHE_TAG}`,
  ...['ui/commentary','audio/broadcast','render/booth','render/booth-cast','render/booth-action','render/booth-fits','render/booth-groom','render/booth-set','game/calls','game/commentary','game/programme','game/draws','game/race','game/campaign','ui/campaign','ui/diary','ui/bulletin','game/throw-cycle','game/gestures','game/routine','game/footwork','ui/footing','render/board-kit','game/film','game/perfect','game/same-double','game/comeback','ui/film','ui/perfect','ui/call-film','ui/speaker','ui/visit','ui/film-study','game/circuit','game/visitors','game/tactics','game/scouts','ui/roster','ui/events','game/lingo','ui/banter','game/trophies','ui/trophies','game/season','game/scorecard','ui/scorecard','ui/season','game/festival','ui/festival'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./assets/cabinet.css?${CACHE_TAG}`,
  `./assets/season.css?${CACHE_TAG}`,
  `./src/game/field.mjs?${CACHE_TAG}`,
  `./assets/calendar.css?${CACHE_TAG}`,
  `./assets/players.css?${CACHE_TAG}`,
  `./src/ui/portraits.mjs?${CACHE_TAG}`,
  `./assets/scouting.css?${CACHE_TAG}`,
  `./src/game/rivalry.mjs?${CACHE_TAG}`,
  `./src/game/pressure.mjs?${CACHE_TAG}`,
  `./src/game/pressure-lines.mjs?${CACHE_TAG}`,
  `./assets/walk.css?${CACHE_TAG}`,
  `./assets/range.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/ui/group.mjs?${CACHE_TAG}`,
  ...['film-nine','film-wire','film-comeback','boards','palace','masters','blackpool','copper','coast','europe','tokyo','vegas','case','gallery','grandstand','ballroom','skytower','social','marquee','pavilion','entrance','podium','trophy','medals','honours','tour'].map(k=>`./assets/matchroom/${k}.webp`),
  `./assets/players/lineup-01.webp?${CACHE_TAG}`,
  `./assets/players/lineup-02.webp?${CACHE_TAG}`,
  `./assets/players/lineup-03.webp?${CACHE_TAG}`,
  `./assets/players/lineup-04.webp?${CACHE_TAG}`,
  `./assets/players/lineup-05.webp?${CACHE_TAG}`,
  `./assets/players/lineup-06.webp?${CACHE_TAG}`,
  `./assets/players/lineup-07.webp?${CACHE_TAG}`,
  `./assets/players/lineup-08.webp?${CACHE_TAG}`,
  `./assets/players/lineup-09.webp?${CACHE_TAG}`,
  `./assets/players/lineup-10.webp?${CACHE_TAG}`,
  `./assets/players/lineup-11.webp?${CACHE_TAG}`,
  `./assets/players/dot.webp?${CACHE_TAG}`,
  './assets/matchroom/club.webp',
  './assets/matchroom/showtime.webp',
  `./assets/tour.css?${CACHE_TAG}`,
  `./src/game/delivery.mjs?${CACHE_TAG}`,
  `./src/game/route-guide.mjs?${CACHE_TAG}`,
  `./src/game/form-book.mjs?${CACHE_TAG}`,
  `./src/ui/form-book.mjs?${CACHE_TAG}`,
  `./assets/analysis.css?${CACHE_TAG}`,
  `./src/render/riff-hair.mjs?${CACHE_TAG}`,
  `./src/game/lie.mjs?${CACHE_TAG}`,
  `./src/game/markers.mjs?${CACHE_TAG}`,
  `./src/render/lie-camera.mjs?${CACHE_TAG}`,
  `./src/ui/lie.mjs?${CACHE_TAG}`,
  `./assets/lie.css?${CACHE_TAG}`,
  `./src/game/visit-pace.mjs?${CACHE_TAG}`,
  `./src/game/entry.mjs?${CACHE_TAG}`,
  `./assets/pad.css?${CACHE_TAG}`,
  `./src/game/pad-input.mjs?${CACHE_TAG}`,
  `./src/ui/gamepad.mjs?${CACHE_TAG}`,
  `./src/ui/pad-nav.mjs?${CACHE_TAG}`,
  `./src/ui/input-desk.mjs?${CACHE_TAG}`,
  `./src/ui/view-tip.mjs?${CACHE_TAG}`,
  `./assets/home-spot.css?${CACHE_TAG}`,
  `./src/ui/home-spot.mjs?${CACHE_TAG}`,
  `./assets/first-visit.css?${CACHE_TAG}`,
  `./src/game/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/stance.mjs?${CACHE_TAG}`,
  `./assets/stance.css?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./src/ui/visit-lens.mjs?${CACHE_TAG}`,
  `./src/render/mini-studio.mjs?${CACHE_TAG}`,
  `./src/game/rival-kit.mjs?${CACHE_TAG}`,
  `./src/render/rival-dart.mjs?${CACHE_TAG}`,
  `./src/game/route-book.mjs?${CACHE_TAG}`,
  `./src/game/last-dart.mjs?${CACHE_TAG}`,
  `./src/game/practice-book.mjs?${CACHE_TAG}`,
  `./src/ui/treble-table.mjs?${CACHE_TAG}`,
  `./src/game/treble-table.mjs?${CACHE_TAG}`,
  `./assets/treble-table.css?${CACHE_TAG}`,
  `./src/ui/cover-view.mjs?${CACHE_TAG}`,
  ...['wire-call','play-miss','chalk-duel'].flatMap(id=>[
    `./src/game/${id}.mjs?${CACHE_TAG}`,
    `./src/ui/${id}.mjs?${CACHE_TAG}`,
    `./assets/${id}.css?${CACHE_TAG}`
  ]),
  `./assets/twenty.css?${CACHE_TAG}`,
  `./src/ui/twenty.mjs?${CACHE_TAG}`,
  `./src/game/placement.mjs?${CACHE_TAG}`,
  `./src/game/splits.mjs?${CACHE_TAG}`,
  `./src/game/review.mjs?${CACHE_TAG}`,
  `./src/ui/review.mjs?${CACHE_TAG}`,
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/respect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./src/render/result-lens.mjs?${CACHE_TAG}`,
  `./src/render/landing-lens.mjs?${CACHE_TAG}`,
  `./src/ui/optic.mjs?${CACHE_TAG}`,
  `./src/ui/cabinet.mjs?${CACHE_TAG}`,
  `./src/game/exhibition.mjs?${CACHE_TAG}`,
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap','sid','riff'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
  `./assets/matchroom/sunday.webp?${CACHE_TAG}`,
  `./assets/matchroom/league.webp?${CACHE_TAG}`,
  './assets/matchroom/arena.webp',
  `./assets/matchroom/arena.webp?${CACHE_TAG}`,
  `./assets/club.css?${CACHE_TAG}`,
  `./src/ui/academy-entry.mjs?${CACHE_TAG}`,
  `./src/ui/club.mjs?${CACHE_TAG}`,
  `./src/ui/scorer.mjs?${CACHE_TAG}`,
  `./src/ui/foyer.mjs?${CACHE_TAG}`,
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  `./assets/matchroom/snug.webp?${CACHE_TAG}`,
  ...['anton','barlow-condensed','manrope','caveat','fraunces','jetbrains-mono'].map(font => `./assets/matchroom/${font}.woff2`),
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  `./assets/matchroom/walnut.webp?${CACHE_TAG}`,
  './assets/voice-digests.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/ui/interval.mjs?${CACHE_TAG}`,
  `./src/game/interval.mjs?${CACHE_TAG}`,
  `./src/game/locker.mjs?${CACHE_TAG}`,
  `./src/ui/locker.mjs?${CACHE_TAG}`,
  `./src/ui/venues.mjs?${CACHE_TAG}`,
  `./assets/locker.css?${CACHE_TAG}`,
  `./assets/navigation.css?${CACHE_TAG}`,
  `./assets/case.css?${CACHE_TAG}`,
  `./assets/finish.css?${CACHE_TAG}`,
  `./assets/broadcast.css?${CACHE_TAG}`,
  `./assets/foyer.css?${CACHE_TAG}`,
  `./assets/match.css?${CACHE_TAG}`,
  `./assets/scorer.css?${CACHE_TAG}`,
  `./assets/pocket.css?${CACHE_TAG}`,
  `./assets/oche-view.css?${CACHE_TAG}`,
  `./src/ui/pause.mjs?${CACHE_TAG}`,
  `./src/ui/collection.mjs?${CACHE_TAG}`,
  `./src/render/showcase.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/room.mjs?${CACHE_TAG}`,
  `./assets/music/ambience/crowd.mp3?${CACHE_TAG}`,
  `./assets/matchroom/terrace.mp3?${CACHE_TAG}`,
  `./src/game/grouping.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/number-ring.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/quality.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./src/render/impact.mjs?${CACHE_TAG}`,
  ...['trev','kev','bev'].flatMap(who => ['hype','neutral','proud','tease'].map(face => `./assets/cast/${who}_${face}.webp?${CACHE_TAG}`)),
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
  `./assets/music/a1_east_end_rhodes.mp3?${CACHE_TAG}`,
  `./assets/music/a2_velvet_b3_soul.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_ally_pally.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_boozer.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_league.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_sunday.mp3?${CACHE_TAG}`,
  `./assets/music/b1_sunday_acoustic.mp3?${CACHE_TAG}`,
  `./assets/music/b2_mile_end_twotone.mp3?${CACHE_TAG}`,
  `./assets/music/c1_velvet_80s_juke.mp3?${CACHE_TAG}`,
  `./assets/music/c2_ally_pally_walkon.mp3?${CACHE_TAG}`,
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report) {
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
